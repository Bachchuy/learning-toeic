import type { Metadata } from "next";
import { StudyHub } from "@/features/study/components/study-hub";
import { requireUser } from "@/shared/auth";

export const metadata: Metadata = {
  title: "Khu học tập",
  description: "Chọn hoạt động học và luyện TOEIC theo mục tiêu.",
};

export default async function StudyPage() {
  await requireUser({ redirectTo: "/study" });
  return <StudyHub />;
}
