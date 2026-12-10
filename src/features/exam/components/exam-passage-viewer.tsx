"use client";

import { Card } from "@/components/ui/card";
import { FileText } from "lucide-react";

interface ExamPassageViewerProps {
  docType?: string | null;
  title?: string | null;
  content: string;
}

export function ExamPassageViewer({
  docType,
  title,
  content,
}: ExamPassageViewerProps) {
  return (
    <Card className="min-w-0 p-4 sm:p-5 bg-white border border-[#E2E8F0] shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-[#F1F5F9]">
        <FileText className="w-4 h-4 text-[#2563EB]" />
        <span className="text-xs font-bold text-[#0F172A] uppercase">
          {docType || "Văn bản bài đọc"}
        </span>
        {title && (
          <span className="min-w-0 break-words text-xs text-[#475569]">
            — {title}
          </span>
        )}
      </div>

      <div role="region" aria-label="Văn bản bài thi" tabIndex={0} lang="en" className="break-words whitespace-pre-wrap text-base leading-[1.85] text-[#0F172A] bg-[#FAFAF7] p-3 sm:p-4 rounded-lg border border-[#E2E8F0] max-h-[55dvh] overflow-y-auto focus-visible:outline-2 focus-visible:outline-[#2563EB]">
        {content}
      </div>
    </Card>
  );
}
