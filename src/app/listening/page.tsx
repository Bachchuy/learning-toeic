import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/shared/auth";
import { ListeningStudio } from "@/features/listening/components/listening-studio";

export const metadata:Metadata={title:"Luyện nghe",description:"Tự luyện nghe, chép chính tả và nói nhại với bài mẫu công sở."};
export default async function ListeningPage(){
  await requireUser({redirectTo:"/listening"});
  return <div className="mx-auto max-w-5xl space-y-3 pb-20 pt-2">
    <Link href="/exam" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#2563EB] underline underline-offset-4">← Quay lại phòng thi</Link>
    <ListeningStudio/>
  </div>;
}
