"use client";

import {useEffect, useRef, useState} from "react";
import {
  useLearnProgressScope, useProgressDraft, getProgressDraft, inspectScopedProgress, keepRecovery,
  readRecovery, replaceScopedProgress, type ProgressRead,
} from "../lib/learn-progress-storage";
import {hasStudyProgress} from "../lib/learn-progress-schema";
import type {CloudProgress} from "../lib/progress-sync-actions";

type Result = {ok: true; cloud: CloudProgress | null} | {ok: false; error: string; conflict?: boolean};
type Choice = "upload" | "download" | "recover";
type Inspection = {
  local: Extract<ProgressRead, {ok: true}>;
  cloud: CloudProgress | null;
  recovery: ReturnType<typeof readRecovery>;
};

const changed = "Tiến độ đã thay đổi. Kiểm tra lại trước khi tiếp tục.";
const localFailure = "Không thể xác nhận bản lưu trên thiết bị. Kiểm tra dung lượng và quyền lưu trữ rồi thử lại.";

export function ProgressSyncPanel() {
  const scope = useLearnProgressScope();
  const draft = useProgressDraft();
  if (!scope.includes(":user:")) return null;
  if (draft) return <p data-progress-sync-pending role="status" className="text-sm">
    Chờ xác nhận lưu trên thiết bị trước khi đồng bộ.
  </p>;
  return <SyncControls key={scope} scope={scope}/>;
}

function SyncControls({scope}: {scope: string}) {
  const userId = scope.includes(":user:") ? scope.split(":user:")[1] : null;
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [choice, setChoice] = useState<Choice | null>(null);
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, [scope]);
  if (!userId) return null;

  const btn = "min-h-11 rounded-lg border border-border-input bg-white px-3 py-2 text-sm font-semibold text-primary disabled:opacity-50";
  async function request(payload: object): Promise<Result> {
    try {
      const res = await fetch("/api/learn-progress", {
        method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({...payload, userId}),
      });
      if (!res.ok) throw Error();
      return await res.json() as Result;
    } catch {
      return {ok: false, error: "Chưa xác nhận được bản trên máy chủ. Hãy kiểm tra lại trước khi thử tiếp."};
    }
  }

  async function inspect() {
    if (busy || getProgressDraft(scope)) return;
    const token = ++generation.current;
    setBusy(true);
    setChoice(null);
    setInspection(null);
    setMessage("");
    const result = await request({action: "read"});
    if (token !== generation.current) return;
    setBusy(false);
    if (!result.ok) return setMessage(result.error);
    const local = inspectScopedProgress(scope);
    if (!local.ok) {
      return setMessage(local.reason === "invalid"
        ? "Dữ liệu trên thiết bị bị lỗi hoặc khác phiên bản. Đã chặn đồng bộ để giữ nguyên cả hai bản."
        : localFailure);
    }
    setInspection({cloud: result.cloud, local, recovery: readRecovery(scope)});
    setMessage(result.cloud ? "Đã kiểm tra bản lưu trên máy chủ." : "Chưa có bản lưu trên máy chủ.");
  }

  async function confirm() {
    if (!choice || !inspection || busy || getProgressDraft(scope)) return;
    const {cloud, local, recovery} = inspection;
    const token = ++generation.current;
    const canCommit = () => token === generation.current && !getProgressDraft(scope);
    setBusy(true);
    setChoice(null);
    setInspection(null);
    setMessage("");
    try {
      // Revalidate both the account and the inspected revision before restoring.
      // Saving also checks the revision atomically in the server action.
      const latest = await request({action: "read"});
      if (!canCommit()) return;
      if (!latest.ok) return setMessage(latest.error);
      if (latest.cloud?.revision !== cloud?.revision || latest.cloud?.updatedAt !== cloud?.updatedAt) {
        return setMessage(changed);
      }
      const current = inspectScopedProgress(scope);
      if (!current.ok) return setMessage(localFailure);
      if (current.raw !== local.raw) return setMessage(changed);
      if (choice === "upload") {
        if (!hasStudyProgress(current.snapshot)) return setMessage("Không tải bản trống lên máy chủ.");
        if (cloud && !(await keepRecovery(scope, cloud.snapshot, local.raw, canCommit)).ok) return setMessage(localFailure);
        if (!canCommit()) return;
        const verified = inspectScopedProgress(scope);
        if (!verified.ok || verified.raw !== current.raw) return setMessage(changed);
        const result = await request({action: "save", raw: JSON.stringify(current.snapshot), revision: cloud?.revision ?? 0});
        if (token !== generation.current) return;
        return setMessage(result.ok
          ? "Đã lưu bản tiến độ lên máy chủ. Nếu vừa học thêm, hãy kiểm tra lại để lưu phần mới."
          : result.error);
      }
      if (choice === "recover" && (!recovery || recovery.raw !== readRecovery(scope)?.raw)) {
        return setMessage(changed);
      }
      const next = choice === "recover" ? recovery?.snapshot : cloud?.snapshot;
      if (!next) return setMessage(localFailure);
      const result = await replaceScopedProgress(scope, local.raw, next,
        choice === "recover" ? recovery?.raw ?? undefined : undefined, canCommit);
      if (!canCommit()) return;
      if (!result.ok) return setMessage(result.reason === "conflict" ? changed : localFailure);
      setMessage(choice === "recover" ? "Đã khôi phục bản dự phòng về thiết bị." : "Đã khôi phục bản đã kiểm tra từ máy chủ.");
    } finally {
      if (token === generation.current) setBusy(false);
    }
  }

  const cloud = inspection?.cloud;
  const hasLocal = inspection && hasStudyProgress(inspection.local.snapshot);
  const hasRemote = cloud && hasStudyProgress(cloud.snapshot);
  return <details data-progress-sync className="rounded-xl border border-border-default bg-white px-3">
    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-primary">Sao lưu và đồng bộ tiến độ</summary>
    <div className="space-y-3 pb-3">
      <p className="text-sm text-text-secondary">Đồng bộ theo yêu cầu. Không tự động hợp nhất hoặc ghi đè giữa các thiết bị.</p>
      <button type="button" className={btn} disabled={busy} onClick={inspect}>Kiểm tra bản lưu</button>
      {message && <p role="status" className="text-sm">{message}</p>}
      {inspection && <>
        <p className="text-sm">{cloud ? "Bản máy chủ: phiên bản "+cloud.revision+" · "+new Date(cloud.updatedAt).toLocaleString("vi-VN") : "Chưa sao lưu."}</p>
        {!hasLocal && <p className="text-sm">Chưa có tiến độ trên thiết bị để tải lên.</p>}
        {cloud && !hasRemote && <p className="text-sm">Bản máy chủ trống, không dùng để khôi phục.</p>}
        <div className="flex flex-wrap gap-2">
          {hasLocal && <button className={btn} disabled={busy} type="button" onClick={() => setChoice("upload")}>Lưu bản trên thiết bị lên máy chủ</button>}
          {hasRemote && <button className={btn} disabled={busy} type="button" onClick={() => setChoice("download")}>Khôi phục bản máy chủ về thiết bị</button>}
          {inspection.recovery && <button className={btn} disabled={busy} type="button" onClick={() => setChoice("recover")}>Khôi phục bản dự phòng về thiết bị</button>}
        </div>
      </>}
      {choice && <div className="space-y-2 rounded-lg border border-border-input p-3">
        <p className="text-sm">{choice === "upload"
          ? (cloud ? "Thay thế toàn bộ bản lưu máy chủ bằng bản trên thiết bị?" : "Tạo bản lưu từ tiến độ hiện tại?")
          : choice === "recover" ? "Thay thế tiến độ cục bộ bằng bản dự phòng trên thiết bị?"
          : "Thay thế toàn bộ tiến độ cục bộ bằng bản máy chủ đã kiểm tra?"} Hai bản không được hợp nhất.</p>
        <p className="text-sm">Thiết bị chỉ giữ một bản dự phòng gần nhất trước khi thay thế tiến độ.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} disabled={busy} onClick={confirm}>Xác nhận {choice === "upload" ? "lưu" : "khôi phục"}</button>
          <button type="button" className={btn} disabled={busy} onClick={() => setChoice(null)}>Hủy</button>
        </div>
      </div>}
    </div>
  </details>;
}
