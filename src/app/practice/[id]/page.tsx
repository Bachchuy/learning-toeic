import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/shared/auth";
import { formatGrammarTagName } from "@/core/grammarTags";
import { PracticeRunner } from "@/features/practice/components/practice-runner";
import type { PracticeQuestion } from "@/features/practice/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Phiên luyện tập Part 5",
  description: "Làm bài luyện tập TOEIC Part 5 tập trung với giải thích thích ứng.",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PracticeSessionPage({ params }: PageProps) {
  const { id } = await params;
  const { user, supabase } = await requireUser({ redirectTo: `/practice/${id}` });

  // Lấy thông tin phiên
  const { data: session, error: sessionError } = await supabase
    .from("practice_sessions")
    .select("id, total_questions, completed_at, user_id")
    .eq("id", id)
    .single();

  if (sessionError || !session || session.user_id !== user.id) {
    notFound();
  }

  // Nếu phiên đã hoàn thành trước đó, chuyển thẳng sang trang kết quả
  if (session.completed_at) {
    redirect(`/practice/${id}/result`);
  }

  // Lấy danh sách câu hỏi của phiên (BẤT BIẾN: KHÔNG CÓ ĐÁP ÁN)
  const { data: sessionQuestions, error: questionsError } = await supabase
    .from("session_questions")
    .select(
      `
      order_index,
      questions!inner (
        id,
        stem,
        option_a,
        option_b,
        option_c,
        option_d,
        tag_id,
        difficulty,
        grammar_tags!inner (
          tag_code,
          name_vi
        )
      )
    `
    )
    .eq("session_id", id)
    .order("order_index");

  if (questionsError || !sessionQuestions || sessionQuestions.length === 0) {
    notFound();
  }

  interface SessionQuestionRow {
    order_index: number;
    questions: {
      id: string;
      stem: string;
      option_a: string;
      option_b: string;
      option_c: string;
      option_d: string;
      tag_id: number;
      difficulty: number;
      grammar_tags: {
        tag_code: string;
        name_vi: string;
      };
    };
  }

  // Transform về định dạng PracticeQuestion
  const questions: PracticeQuestion[] = (
    sessionQuestions as unknown as SessionQuestionRow[]
  ).map((sq) => ({
    id: sq.questions.id,
    order_index: sq.order_index,
    stem: sq.questions.stem,
    option_a: sq.questions.option_a,
    option_b: sq.questions.option_b,
    option_c: sq.questions.option_c,
    option_d: sq.questions.option_d,
    tag_id: sq.questions.tag_id,
    tag_name_vi: formatGrammarTagName(
      sq.questions.grammar_tags.tag_code,
      sq.questions.grammar_tags.name_vi
    ),
    difficulty: sq.questions.difficulty,
  }));

  // Tải lại từ dữ liệu đã ghi nhận, không suy luận từ số câu hay localStorage.
  // Chỉ gửi mã câu đã nộp, không gửi đáp án hoặc lời giải trước khi chấm.
  const { data: attempts, error: attemptsError } = await supabase
    .from("attempts")
    .select("question_id")
    .eq("session_id", session.id)
    .eq("user_id", user.id);

  if (attemptsError || !attempts || questions.length !== session.total_questions) {
    return (
      <section className="mx-auto max-w-md space-y-4 p-6">
        <h1 className="text-xl font-bold">Chưa tải đủ tiến độ phiên này</h1>
        <p>Hãy tải lại để tiếp tục đúng câu chưa làm. Không cần tạo phiên mới.</p>
        <a className="inline-block py-3 underline" href={`/practice/${session.id}`}>Tải lại phiên</a>
      </section>
    );
  }

  return (
    <PracticeRunner
      key={session.id}
      sessionId={session.id}
      questions={questions}
      answeredQuestionIds={attempts.map((row) => row.question_id)}
    />
  );
}
