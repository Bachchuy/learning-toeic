import type {ReviewWorkload} from "@/core/review-workload";
import Link from "next/link";
export function ReviewWorkloadPanel({workload,newHref}:{workload:ReviewWorkload;newHref:string}){
 const max=Math.max(1,...workload.days.map(d=>d.count));
 return <section aria-label="Khối lượng ôn tập" className="space-y-4 rounded-xl border border-border-default bg-white p-4 sm:p-5">
  <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-lg font-bold">Lịch học và ôn tập</h2><p className="text-sm text-text-secondary">Phân biệt từ mới với những thẻ đã có lịch.</p></div>{workload.newCount>0&&<Link href={newHref} className="inline-flex min-h-11 items-center rounded-lg border border-primary px-3 text-sm font-semibold text-primary">Bắt đầu lịch cho {Math.min(10,workload.newCount)} thẻ mới</Link>}</div>
  <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[{name:"Thẻ mới",n:workload.newCount},{name:"Đang học đến hạn",n:workload.learning},{name:"Ôn đến hạn",n:workload.review},{name:"Học lại đến hạn",n:workload.relearning}].map(item=><div key={item.name} className="rounded-lg bg-bg-muted p-3"><dt className="text-xs text-text-secondary">{item.name}</dt><dd className="text-2xl font-bold tabular-nums">{item.n}</dd></div>)}</dl>
  <div className="space-y-2"><h3 className="text-sm font-semibold">Lịch 7 ngày tới</h3><p className="text-xs text-text-secondary">Còn {workload.laterToday} thẻ sẽ đến hạn trong hôm nay. Lịch hiện tại, không dự đoán thay đổi sau khi ôn.</p><div className="grid grid-cols-7 gap-1">{workload.days.map(d=><div key={d.date} className="min-w-0 text-center"><p className="text-xs font-semibold tabular-nums">{d.count}</p><div className="flex h-16 items-end justify-center"><div className="w-4/5 rounded-t bg-primary" style={{height:d.count?Math.max(6,d.count/max*100)+"%":"0%"}}/></div><p className="mt-1 text-[10px] text-text-secondary">{d.date.slice(8)}/{d.date.slice(5,7)}</p></div>)}</div></div>
 </section>;
}
