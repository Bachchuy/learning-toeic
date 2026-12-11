"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, ChartNoAxesColumn, Layers, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { StreakFlame } from "@/components/ui/streak-flame";
import { ROADMAP_STEPS } from "@/core/roadmap";
import { CANONICAL_GRAMMAR_TAGS } from "@/core/grammarTags";
import { summarizeActivity, type ActivityDay, type ExamAnalyticsItem } from "@/core/learning-analytics";
import type { SkillMasteryStatsResult, DailyActivityResult, StreakSummaryResult, ExamAnalyticsResult, ReviewAnalyticsResult, TopicMasteryItem } from "../actions";

const number=(n:number)=>n.toLocaleString("vi-VN");
const pct=(n:number)=>n.toLocaleString("vi-VN",{maximumFractionDigits:1})+"%";
const dateLabel=(value:string)=>new Date(value).toLocaleDateString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"});
const statusClasses={
  insufficient:"bg-[#F8FAFC] border-[#CBD5E1] text-[#475569]",
  needs_review:"bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]",
  proficient:"bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]",
  mastered:"bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]",
};
const shortStatus={insufficient:"Chưa đủ dữ liệu",needs_review:"Cần củng cố",proficient:"Khá chắc",mastered:"Thành thạo"};

interface StatsViewProps{
  stats:SkillMasteryStatsResult;
  dailyActivity:DailyActivityResult;
  streak:StreakSummaryResult;
  examAnalytics:ExamAnalyticsResult;
  reviewAnalytics:ReviewAnalyticsResult;
}
function Metric({label,value,description}:{label:string;value:string;description:string}){
  return <Card variant="stat" className="min-w-0 space-y-2">
    <p className="text-xs font-semibold text-[#475569]">{label}</p>
    <p className="break-words font-mono text-2xl font-bold tracking-tight tabular-nums text-[#0F172A] sm:text-3xl">{value}</p>
    <p className="text-xs leading-relaxed text-[#475569]">{description}</p>
  </Card>;
}
function ActivityChart({days,field,title,color}:{days:ActivityDay[];field:"count"|"reviewCount";title:string;color:string}){
  const max=Math.max(1,...days.map(d=>d[field]));
  return <section aria-label={title} className="space-y-2">
    <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
    <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-14" aria-hidden="true">
      {days.map(d=><div key={d.date} className={`flex min-w-0 flex-col items-center justify-end gap-1 rounded-md border px-1 py-2 ${d.isToday?"border-[#2563EB] bg-[#EFF6FF]":"border-[#E2E8F0] bg-[#FAFAF7]"}`}>
        <span className="max-w-full truncate font-mono text-[11px] tabular-nums text-[#0F172A]" title={number(d[field])}>{number(d[field])}</span>
        <div className="flex h-14 w-full justify-center items-end border-b border-[#CBD5E1]">
          <div className="w-3 rounded-t-sm" style={{height:`${d[field]/max*100}%`,backgroundColor:color}}/>
        </div>
        <span className="text-[10px] text-[#475569]">{d.fullDateFormatted}</span>
      </div>)}
    </div>
    <p className="text-xs text-[#475569]">Thang riêng: 0–{number(max)} lượt/ngày.</p>
  </section>;
}
function ExamPanel({exams,error}:ExamAnalyticsResult){
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const selected=exams.find(e=>e.id===selectedId)??exams[0];
  const latestReading=exams.find(e=>e.readingScore!==null);
  const latestListening=exams.find(e=>e.listeningScore!==null);
  const modeLabel=(e:ExamAnalyticsItem)=>e.mode==="reading"?"Reading":e.mode==="listening"?"Listening":e.mode==="full"?"Listening & Reading":"Chưa rõ phần thi";
  return <Card className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><h2 className="text-lg font-bold">Thi thử TOEIC</h2><p className="mt-1 text-xs text-[#475569]">Tối đa 20 lần nộp gần nhất đã hoàn tất.</p></div>
      <Link href="/exam" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#2563EB] underline underline-offset-4">Phòng thi <ArrowRight className="size-4" aria-hidden="true"/></Link>
    </div>
    {error?<p role="status" className="text-sm text-[#9F1239]">{error}</p>:exams.length===0?<p className="text-sm text-[#475569]">Chưa có kết quả thi thử được lưu.</p>:<>
      <div className="grid grid-cols-2 gap-3">
        <Metric label="Reading gần nhất" value={latestReading?number(latestReading.readingScore!)+"/495":"—"} description={latestReading?dateLabel(latestReading.date):"Chưa có điểm phần Đọc"}/>
        <Metric label="Listening gần nhất" value={latestListening?number(latestListening.listeningScore!)+"/495":"—"} description={latestListening?dateLabel(latestListening.date):"Chưa có điểm phần Nghe"}/>
      </div>
      <p className="text-xs leading-relaxed text-[#475569]">Điểm quy đổi mô phỏng đã lưu, không phải điểm ETS chính thức. Không cộng hai phần từ các lần thi khác nhau.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {(["readingScore","listeningScore"] as const).map(field=>{
          const series=exams.filter(e=>e[field]!==null).slice(0,10).reverse();
          return <section key={field} aria-label={field==="readingScore"?"Điểm Reading theo lần thi":"Điểm Listening theo lần thi"} className="min-w-0 space-y-2 rounded-lg border border-[#E2E8F0] p-3">
            <h3 className="text-sm font-semibold">{field==="readingScore"?"Reading":"Listening"} · tối đa 10 lần</h3>
            {series.length===0?<p className="text-xs text-[#475569]">Chưa có dữ liệu.</p>:<div className="flex items-end gap-1.5">
              {series.map(e=><div key={e.id} role="group" className="flex min-w-0 flex-1 flex-col items-center gap-1" aria-label={`${dateLabel(e.date)}: ${e[field]}/495 điểm`}>
                <span className="max-w-full truncate font-mono text-[10px]">{e[field]}</span>
                <div className="flex h-20 w-full items-end justify-center border-b border-[#CBD5E1]"><div className="w-full max-w-8 rounded-t-sm bg-[#2563EB]" style={{height:`${(e[field]??0)/495*100}%`}}/></div>
                <span className="text-[10px] text-[#475569]">{dateLabel(e.date).split("/").slice(0,2).join("/")}</span>
              </div>)}
            </div>}
            <p className="text-[11px] text-[#475569]">Thang 0–495; thứ tự từ cũ đến mới, không phải trục thời gian liên tục.</p>
          </section>;
        })}
      </div>
      <label className="block text-sm font-semibold" htmlFor="stats-exam">Chọn lần thi để xem theo Part</label>
      <select id="stats-exam" value={selected?.id??""} onChange={e=>setSelectedId(e.target.value)} className="min-h-11 w-full min-w-0 rounded-lg border border-[#8190A6] bg-white px-3 text-sm">
        {exams.map(e=><option key={e.id} value={e.id}>{dateLabel(e.date)} · {modeLabel(e)} · {e.title}</option>)}
      </select>
      {selected&&<div className="space-y-3" aria-live="polite">
        <p className="break-words text-sm font-semibold">{selected.title} · {modeLabel(selected)}</p>
        {selected.parts.length===0?<p className="text-xs text-[#475569]">Lần thi này không lưu đủ dữ liệu từng Part.</p>:selected.parts.map(p=><div key={p.part} className="space-y-1">
          <div className="flex items-baseline justify-between gap-2 text-sm"><span>Part {p.part}</span><span className="font-mono tabular-nums">{p.correct}/{p.total} đúng</span></div>
          <div className="h-2 rounded-full bg-[#E2E8F0]" role="progressbar" aria-label={`Tỷ lệ đúng Part ${p.part}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p.correct/p.total*100)}><div className="h-full rounded-full bg-[#2563EB]" style={{width:`${p.correct/p.total*100}%`}}/></div>
        </div>)}
      </div>}
      <details className="border-t border-[#E2E8F0] pt-2"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[#2563EB]">Lịch sử điểm theo từng phần ({exams.length})</summary>
        <div className="space-y-2">{exams.map(e=><div key={e.id} className="rounded-lg border border-[#E2E8F0] p-3">
          <p className="break-words text-sm font-semibold">{e.title}</p><p className="mt-1 text-xs text-[#475569]">{dateLabel(e.date)} · {modeLabel(e)}</p>
          <p className="mt-2 text-xs font-mono tabular-nums">R: {e.readingScore??"—"} · L: {e.listeningScore??"—"}</p>
        </div>)}</div>
      </details>
    </>}
  </Card>;
}
export function StatsView({stats,dailyActivity,streak,examAnalytics,reviewAnalytics}:StatsViewProps){
  const topics=[...stats.group1Sufficient,...stats.group2Insufficient];
  const byCode=new Map(topics.map(t=>[t.tagCode,t]));
  const [selectedCode,setSelectedCode]=useState<string|null>(null);
  const selected:TopicMasteryItem|undefined=byCode.get(selectedCode??stats.weakestTopic?.tagCode??ROADMAP_STEPS[0].tagCode);
  const mastered=topics.filter(t=>t.masteryLabel==="mastered").length;
  const totals=summarizeActivity(dailyActivity.days);
  return <div className="mx-auto max-w-5xl space-y-4 pb-8 pt-2 sm:space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0"><h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">Thống kê học tập</h1><p className="mt-2 text-sm text-[#475569]">Nhìn lại nhịp học và chọn điểm cần củng cố.</p></div>
      <Link href="/" className={buttonVariants({variant:"secondary",size:"default"})}>Việc nên học hôm nay <ArrowRight className="size-4" aria-hidden="true"/></Link>
    </header>
    <Card className="space-y-4">
      <div><h2 className="flex items-center gap-2 text-lg font-bold"><Target className="size-5 text-[#2563EB]" aria-hidden="true"/> Chẩn đoán ngữ pháp</h2><p className="mt-1 text-sm text-[#475569]">ARM dùng tối đa 20 lượt gần nhất cho từng chủ điểm; dưới 5 lượt chưa đủ dữ liệu. Nhãn thành thạo có thể đạt theo Fast-track.</p></div>
      {stats.error?<p role="status" className="text-sm text-[#9F1239]">Chưa thể xác định độ vững.</p>:<>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#475569]">
          {(["needs_review","proficient","mastered","insufficient"] as const).map(label=><span key={label} className="inline-flex items-center gap-1.5"><span className={`size-3 rounded-sm border ${statusClasses[label]}`} aria-hidden="true"/>{shortStatus[label]} ({topics.filter(t=>t.masteryLabel===label).length})</span>)}
        </div>
        <p className="text-sm text-text-secondary">{selectedCode?"Chủ điểm đang xem":stats.weakestTopic?"Chủ điểm cần chú ý theo dữ liệu hiện có":"Chọn chủ điểm để kiểm tra độ vững; chưa xác định điểm yếu."}</p>
        {selected&&<section aria-label="Chi tiết chủ điểm" className="space-y-3 rounded-lg border border-[#E2E8F0] bg-bg-page p-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{selected.nameVi}</h3><span className={`rounded-md border px-2 py-1 text-xs font-semibold ${statusClasses[selected.masteryLabel]}`}>{shortStatus[selected.masteryLabel]}</span></div>
          <div className="grid grid-cols-2 gap-2">
            <div><p className="text-xs text-[#475569]">Cửa sổ gần nhất</p><p className="font-mono text-lg font-bold">{selected.windowCorrect}/{selected.windowTotal} đúng</p></div>
            <div><p className="text-xs text-[#475569]">Toàn bộ lịch sử</p><p className="break-words font-mono text-lg font-bold">{number(selected.correctAttempts)}/{number(selected.totalAttempts)} đúng</p></div>
          </div>
          {selected.windowTotal>=5?<><div className="flex justify-between gap-2 text-xs"><span>Điểm ARM</span><span className="font-mono font-semibold">{pct(selected.masteryPercentage)}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#E2E8F0]" role="progressbar" aria-label="Điểm ARM chủ điểm" aria-valuemin={0} aria-valuemax={100} aria-valuenow={selected.masteryPercentage}><div className={`h-full ${selected.badgeInfo.barClass}`} style={{width:`${selected.masteryPercentage}%`}}/></div></>:<p className="text-sm text-[#475569]">Cần thêm {5-selected.windowTotal} lượt để đủ mẫu đánh giá.</p>}
          <p className="text-xs text-[#475569]">ARM phản ánh độ vững theo mẫu hiện có, không phải tỷ lệ đúng hay dự báo điểm thi TOEIC.</p>
          <div className="flex flex-wrap gap-2">
            <Link href={`/learn/${encodeURIComponent(selected.tagCode)}`} className={buttonVariants({variant:"primary",size:"default"})}><BookOpen className="size-4" aria-hidden="true"/> Xem lý thuyết</Link>
            <Link href={`/practice/new?topic=${encodeURIComponent(selected.tagCode)}&count=10`} className={buttonVariants({variant:"secondary",size:"default"})}><ChartNoAxesColumn className="size-4" aria-hidden="true"/> Chọn phiên luyện</Link>
          </div>
        </section>}
        <details className="border-t border-border-default pt-1"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-primary">Xem bản đồ 16 chủ điểm</summary>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4" role="group" aria-label="Chọn chủ điểm phân tích">
          {ROADMAP_STEPS.map(step=>{
            const t=byCode.get(step.tagCode);
            const name=CANONICAL_GRAMMAR_TAGS[step.tagCode]?.shortName??step.tagCode;
            const status=t?.masteryLabel;
            return <button type="button" key={step.tagCode} disabled={!t} aria-pressed={selected?.tagCode===step.tagCode} onClick={()=>setSelectedCode(step.tagCode)} className={`min-w-0 min-h-20 space-y-1 rounded-lg border p-3 text-left ${status?statusClasses[status]:"border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]"} ${selected?.tagCode===step.tagCode?"ring-2 ring-[#2563EB] ring-offset-1":""}`}>
              <span className="block break-words text-xs font-semibold">{name}</span>
              <span className="block font-mono text-xl font-bold tabular-nums">{t&&t.windowTotal>=5?pct(t.masteryPercentage):"—"}</span>
              <span className="block text-[11px] leading-snug">{status?shortStatus[status]:"Chưa tải được"}</span>
            </button>;
          })}
        </div>
</details>
      </>}
    </Card>
    <details className="rounded-xl border border-border-default bg-white px-4"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-text-primary">Xem kết quả tích lũy</summary><section aria-label="Lịch sử luyện tập" className="space-y-3 pb-3">
      <h2 className="text-base font-bold">Kết quả tích lũy</h2>
      {stats.error?<p role="status" className="rounded-lg border border-[#E2E8F0] p-4 text-sm text-[#9F1239]">{stats.error}</p>:<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Lượt luyện có chủ điểm" value={number(stats.totalAttempts)} description="Lịch sử attempts"/>
        <Metric label="Lượt trả lời đúng" value={number(stats.totalCorrect)} description="Trong cùng phạm vi"/>
        <Metric label="Tỷ lệ đúng lịch sử" value={stats.totalAttempts>0?pct(stats.overallAccuracy):"—"} description={stats.totalAttempts>0?`${number(stats.totalCorrect)}/${number(stats.totalAttempts)} lượt`:"Chưa có lượt luyện"}/>
        <Metric label="Chủ điểm thành thạo" value={`${mastered}/${topics.length}`} description="Theo nhãn ARM hiện tại"/>
      </div>}
      <p className="text-xs leading-relaxed text-[#475569]">Đếm lượt trả lời chính thức có chủ điểm, không phải số câu hỏi duy nhất. Không cộng lượt tự luyện lý thuyết, FSRS hoặc đề thi thử vào chỉ số này.</p>
    </section></details>
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="flex items-center gap-2 text-lg font-bold"><Calendar className="size-5 text-[#2563EB]" aria-hidden="true"/> Nhịp học · 14 ngày</h2><p className="mt-1 text-xs text-[#475569]">Ngày theo múi giờ Việt Nam, gồm hôm nay.</p></div>
        {streak.error?<p role="status" className="text-xs text-[#9F1239]">{streak.error}</p>:<div className="flex items-center gap-2"><StreakFlame streak={streak.streakDays} size="sm" isLitToday={streak.hasStudiedToday} animate={false}/><span className="font-mono text-sm font-semibold">{streak.streakDays>=365?"≥":""}{streak.streakDays} ngày</span></div>}
      </div>
      {dailyActivity.error?<p role="status" className="text-sm text-[#9F1239]">{dailyActivity.error}</p>:<>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric label="Lượt trả lời" value={number(totals.count)} description="14 ngày"/>
          <Metric label="Tỷ lệ đúng" value={totals.accuracy===null?"—":pct(totals.accuracy)} description="14 ngày"/>
          <Metric label="Lượt ôn thẻ" value={number(totals.reviews)} description="FSRS · tất cả sổ"/>
          <Metric label="Ngày có hoạt động" value={`${totals.activeDays}/14`} description="Luyện hoặc ôn"/>
        </div>
        <details className="border-t border-border-default pt-1"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-primary">Xem biểu đồ nhịp học</summary><ActivityChart days={dailyActivity.days} field="count" title="Luyện câu hỏi" color="#2563EB"/>
        <ActivityChart days={dailyActivity.days} field="reviewCount" title="Ôn từ vựng FSRS" color="#047857"/></details>
        <details className="border-t border-[#E2E8F0] pt-2">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[#2563EB]">Bảng số liệu từng ngày</summary>
          <table className="w-full table-fixed text-left text-xs"><caption className="sr-only">Hoạt động 14 ngày</caption><thead className="text-[#475569]"><tr><th className="py-2">Ngày</th><th>Lượt luyện</th><th>Đúng</th><th>Ôn thẻ</th></tr></thead><tbody>
            {dailyActivity.days.map(d=><tr key={d.date} className="border-t border-[#E2E8F0]"><th scope="row" className="py-2 font-medium">{d.fullDateFormatted}{d.isToday?" · Nay":""}</th><td className="break-words font-mono">{number(d.count)}</td><td className="break-words font-mono">{number(d.correct)}</td><td className="break-words font-mono">{number(d.reviewCount)}</td></tr>)}
          </tbody></table>
        </details>
      </>}
    </Card>
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Lịch ôn FSRS</h2><Link href="/vocab" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#2563EB] underline underline-offset-4">Sổ từ</Link></div>
      {reviewAnalytics.error?<p role="status" className="text-sm text-[#9F1239]">{reviewAnalytics.error}</p>:<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Metric label="Tổng số thẻ" value={number(reviewAnalytics.total??0)} description="Tất cả sổ"/>
        <Metric label="Đến hạn hiện tại" value={number(reviewAnalytics.dueNow??0)} description="Lịch FSRS hiện tại"/>
        <Metric label="7 ngày kế tiếp" value={number(reviewAnalytics.nextSevenDays??0)} description="Chưa đến hạn, trong 7 × 24 giờ"/>
      </div>}
      <p className="text-xs leading-relaxed text-[#475569]">Thống kê toàn bộ sổ, gồm cả IT. Lịch sẽ thay đổi sau khi bạn ôn; đây không phải dự báo số lượt ôn thực tế.</p>
    </Card>
    <ExamPanel {...examAnalytics}/>
    <p className="flex items-start gap-2 text-xs leading-relaxed text-[#475569]"><Layers className="size-4 shrink-0" aria-hidden="true"/> Các nhóm chỉ số đo những hoạt động khác nhau. Không gộp lượt học, thẻ từ và điểm thi thành một chỉ số thành tích duy nhất.</p>
  </div>;
}
