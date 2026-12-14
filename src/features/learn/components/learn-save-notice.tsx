"use client";

import {useState, useEffect} from "react";
import {retryProgress, useLearnProgressScope, useProgressDraft} from "../lib/learn-progress-storage";

const messages = {
  unavailable: "Không truy cập được bộ nhớ. Hãy kiểm tra quyền lưu và dùng kết nối HTTPS.",
  invalid: "Bản cũ không hợp lệ. Đã chặn ghi đè.",
  conflict: "Bản trên thiết bị đã thay đổi. Đã chặn ghi đè.",
  failed: "Không ghi được tiến độ. Hãy kiểm tra dung lượng và quyền lưu.",
  unconfirmed: "Chưa xác nhận được lần ghi trước. Sẽ chỉ kiểm tra, không ghi lại.",
};

// Avoid shifting the lesson on every fast write. A stalled lock must still be
// visible to sighted learners, not only announced to assistive technology.
function Saving() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);
  return <span role="status" data-learn-save="saving" className={slow ? "block bg-amber-50 p-2 text-sm text-amber-950" : "sr-only"}>
    Đang chờ lưu tiến độ. Đừng đóng tab.
  </span>;
}

export function LearnSaveNotice({sticky = false}: {sticky?: boolean}) {
  const scope = useLearnProgressScope();
  const draft = useProgressDraft();
  if (!draft) return null;
  if (!draft.reason) return <Saving/>;

  const verify = draft.reason === "unconfirmed";
  function download() {
    if (!draft) return;
    // A local rescue copy, not an automatic upload or a claim of durable save.
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(draft.preview)], {type: "application/json"}));
    link.download = "tien-do-hoc-tam.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  const button = "min-h-11 px-2 font-semibold underline disabled:opacity-50";
  return <aside data-learn-save={draft.reason} className={(sticky ? "sticky top-14 z-30 " : "") + "rounded-lg border border-amber-600 bg-amber-50 px-3 pt-2 text-sm text-amber-950"}>
    <p role="alert">{messages[draft.reason]} Bản tạm chỉ ở tab này. Đừng tải lại hoặc đóng tab.</p>
    <div className="flex flex-wrap">
      <button type="button" className={button} disabled={draft.saving} onClick={() => void retryProgress(scope)}>
        {draft.saving ? "Đang xử lý…" : verify ? "Kiểm tra lại" : "Thử lưu lại"}
      </button>
      <button type="button" className={button} onClick={download}>Tải bản tạm</button>
    </div>
  </aside>;
}
