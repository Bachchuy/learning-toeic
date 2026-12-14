"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useExamTimer } from "../hooks/use-exam-timer";
import {
  createExamSession, withTimeout, type OpenAttempt, type SessionPaper, type Recovery, type Draft,
} from "../submission-identity";
import type { ExamMode, SubmitExamPayload } from "../types";

export type ExamControls = {
  userAnswers: Record<string, number>;
  handleSelectOption: (id: string, value: number) => void;
  isSubmitting: boolean;
  submitError: string | null;
  showSubmitModal: boolean;
  setShowSubmitModal: (value: boolean) => void;
  handleSubmitExam: () => void;
  timeLeft: number;
  formattedTime: string;
  timerColorClass: string;
  storageWarning: boolean;
};

type SessionProps<E> = {
  paper: SessionPaper;
  mode: ExamMode;
  recover: Recovery;
  submit: (payload: SubmitExamPayload) => Promise<{
    success: boolean; evaluation?: E; error?: string; conflict?: boolean;
    scopeChanged?: boolean; checkReceipt?: boolean;
  }>;
  result: (evaluation: E, retake: () => void) => ReactNode;
  children: (controls: ExamControls) => ReactNode;
};

const warning = "Không lưu được bản nháp mới nhất. Đừng tải lại hoặc đóng tab trước khi nộp thành công.";

const resultWarning = "Đã lưu điểm nhưng chưa thể cập nhật trạng thái trong tab. Nếu tải lại, hãy kiểm tra lịch sử thi.";

// The keyed boundary discards all React state when the server supplies a different account or revision.
export function ExamSession<E>(props: SessionProps<E>) {
  const { ownerKey, paperVersion } = props.paper.scope;
  return <SessionGate key={`${ownerKey}:${paperVersion}:${props.mode}:${props.paper.examSetId}`} {...props} />;
}

function SessionGate<E>(props: SessionProps<E>) {
  const { paper, mode, recover } = props;
  const store = useMemo(() => createExamSession(paper, mode, recover), [paper, mode, recover]);
  const [attempt, setAttempt] = useState<OpenAttempt | null>(null);
  const retryDraft = useRef<Draft | undefined>(undefined);
  const [check, setCheck] = useState(0);
  const [retakeFailed, setRetakeFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(async () => {
      if (!active) return;
      const state = await store.open(retryDraft.current);
      if (active) {
        if (state.status === "completed") retryDraft.current = undefined;
        setAttempt(state);
      }
    });
    return () => { active = false; };
  }, [store, check]);

  function recheck(draft?: Draft) {
    if (draft) retryDraft.current = draft;
    setAttempt(null);
    setCheck(n => n + 1);
  }

  function retake() {
    const next = store.start(true);
    if (next.status !== "active" || !next.saved) {
      setRetakeFailed(true);
      return;
    }
    setRetakeFailed(false);
    retryDraft.current = undefined;
    setAttempt(next);
  }

  const retakeError = retakeFailed && (
    <p role="alert">Không thể lưu lượt thi mới. Hãy kiểm tra bộ nhớ của tab rồi thử lại.</p>
  );
  if (!attempt) return <p role="status" className="p-6">Đang kiểm tra lượt thi…</p>;
  if (attempt.status === "active") return <>
    {retakeError}
    <ActiveExam key={attempt.draft.token} {...props} initial={attempt} store={store}
      retake={retake} recheck={recheck} />
  </>;

  const messages = {
    unauthorized: "Phiên đăng nhập đã thay đổi. Hãy đăng nhập lại đúng tài khoản rồi kiểm tra kết quả.",
    unavailable: "Chưa xác định được bài đã lưu hay chưa. Hãy kiểm tra kết nối và quyền lưu trữ của trang rồi thử lại.",
    changed: "Đề đã đổi phiên bản. Không áp dụng đáp án cũ cho đề mới.",
    corrupt: "Không thể đọc bản nháp. Chỉ bắt đầu lượt mới nếu bạn muốn bỏ bản nháp này.",
  };
  return (
    <section className="mx-auto max-w-lg space-y-4 p-6">
      {attempt.status === "completed" ? <>
        <h1 className="text-xl font-bold">Đã tìm thấy kết quả đã lưu</h1>
        {attempt.storageWarning && <p role="status">{resultWarning}</p>}
        <p>{mode === "reading" ? "Reading" : "Listening"} · {attempt.scaledScore}/495 điểm</p>
        <p>Đúng {attempt.rawScore} câu · {attempt.seconds} giây</p>
        <p>Điểm gốc được giữ nguyên. Lượt này không lưu giải thích từng câu.</p>
      </> : <p role="alert">{messages[attempt.status]}</p>}
      <Link className="block underline" href="/exam#history">Xem lịch sử thi</Link>
      {attempt.status === "unauthorized" && <Link className="block underline" href="/login">Đăng nhập</Link>}
      {retakeError}
      {attempt.status === "unavailable" || attempt.status === "unauthorized"
        ? <Button onClick={() => recheck()}>Kiểm tra lại</Button>
        : <Button onClick={retake}>{attempt.status === "completed" ? "Thi lại" : "Bắt đầu lượt mới"}</Button>}
    </section>
  );
}

function ActiveExam<E>({ paper, submit, result, children, initial, store, recheck, retake }:
  SessionProps<E> & {
    initial: Extract<OpenAttempt, { status: "active" }>;
    store: ReturnType<typeof createExamSession>;
    recheck: (draft: Draft) => void;
    retake: () => void;
  }) {
  const [draft, setDraft] = useState(initial.draft);
  const latest = useRef(initial.draft);
  const locked = useRef(false);
  const [isSubmitting, setSubmitting] = useState(false);
  const [storageWarning, setStorageWarning] = useState(!initial.saved);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<E | null>(null);
  const [verify, setVerify] = useState(false);
  const duration = paper.durationMinutes * 60;

  const save = useCallback((next: Draft) => {
    latest.current = next;
    setDraft(next);
    setStorageWarning(!store.save(next));
  }, [store]);

  const handleSelectOption = useCallback((id: string, value: number) => {
    const current = latest.current;
    if (locked.current || Date.now() >= current.deadline) return;
    save({ ...current, pending: false, answers: { ...current.answers, [id]: value } });
  }, [save]);

  async function send(auto: boolean) {
    if (locked.current) return;
    locked.current = true;
    setShowSubmitModal(false);
    setSubmitting(true);
    setSubmitError(null);
    const current = { ...latest.current, pending: true };
    save(current); // Persist nonce + exact choices before the network request.
    try {
      const response = await withTimeout(submit({
        examSetId: paper.examSetId,
        scope: paper.scope,
        submissionToken: current.token,
        userAnswers: current.answers,
        timeSpentSeconds: auto ? duration :
          Math.max(0, duration - Math.max(0, Math.ceil((current.deadline - Date.now()) / 1000))),
      }));
      if (response.success && response.evaluation) {
        setStorageWarning(!store.acknowledge(current.token));
        setEvaluation(response.evaluation);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setSubmitError(response.error || "Chưa nộp được bài. Hãy thử lại.");
      if (response.scopeChanged || response.conflict || response.checkReceipt) {
        setVerify(true);
        return;
      }
      locked.current = false;
    } catch {
      setSubmitError("Mất kết nối khi nộp bài. Cần kiểm tra kết quả trước khi thử lại.");
      setVerify(true);
    } finally {
      setSubmitting(false);
    }
  }

  const { timeLeft, formattedTime, timerColorClass } = useExamTimer({
    durationMinutes: paper.durationMinutes,
    deadlineMs: draft.deadline,
    isPaused: isSubmitting || !!evaluation || verify,
    onTimeUp: () => {
      // A pending request may already have committed. Never auto-loop on a failed response.
      if (latest.current.pending) {
        setShowSubmitModal(false);
        setSubmitError("Đã hết giờ. Đáp án đã khóa; hãy bấm Nộp bài để thử lại.");
      } else if (Object.keys(latest.current.answers).length > 0) {
        void send(true);
      }
    },
  });

  if (evaluation) return <>
    {storageWarning && <p role="status">{resultWarning}</p>}
    {result(evaluation, retake)}
  </>;
  if (verify) return (
    <section className="mx-auto max-w-lg space-y-4 p-6">
      <p role="alert">{submitError}</p>
      {storageWarning && <p role="status">{warning}</p>}
      <Button onClick={() => recheck(draft)}>Kiểm tra kết quả</Button>
      <Link href="/exam#history" className="block underline">Xem lịch sử thi</Link>
    </section>
  );
  if (timeLeft === 0 && !Object.keys(draft.answers).length) return (
    <section className="p-6">
      <p>Đã hết giờ và chưa có câu trả lời để nộp.</p>
      <Button onClick={retake}>Bắt đầu lượt mới</Button>
    </section>
  );

  const Questions = children;
  return <Questions
    userAnswers={draft.answers} handleSelectOption={handleSelectOption}
    isSubmitting={isSubmitting} submitError={submitError} storageWarning={storageWarning}
    showSubmitModal={showSubmitModal} setShowSubmitModal={setShowSubmitModal}
    handleSubmitExam={() => void send(false)} timeLeft={timeLeft}
    formattedTime={formattedTime} timerColorClass={timerColorClass}
  />;
}
