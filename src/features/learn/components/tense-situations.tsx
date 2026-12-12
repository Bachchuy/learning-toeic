"use client";
import { useState } from "react";
import type {
  GrammarTrap,
  SequenceOfTensesRule,
  TenseComparison,
} from "@/core/grammarLessons";
import {
  HighlightedExample,
  RecallableTranslation,
  SemanticLegend,
} from "./lesson-highlights-context";
import { InlineEnglish } from "./inline-english";

type Shape =
  | "habit"
  | "point"
  | "during"
  | "earlier"
  | "duration"
  | "then"
  | "parallel"
  | "interrupt"
  | "change"
  | "decision"
  | "plan";
type Scene = [Shape, string, string, boolean?];
const contrasts: Record<string, [Scene, Scene]> = {
  pres_cont_vs_pres_simp: [
    ["during", "Đợt trực tạm thời", "Tuần này"],
    ["habit", "Lịch lặp lại", "Mỗi thứ Hai"],
  ],
  pres_perf_vs_past_simp: [
    ["earlier", "Trả tiền", "Hiện tại"],
    ["point", "Trả tiền", "Hôm qua"],
  ],
  pres_perf_cont_vs_pres_perf: [
    ["duration", "Hai giờ kiểm hàng", "Đến nay"],
    ["earlier", "Xong 40 kiện", "Hiện tại"],
  ],
  past_cont_vs_past_simp: [
    ["interrupt", "Đang in", "Khách đến"],
    ["then", "Khách đến", "In thẻ"],
  ],
  past_perf_vs_past_perf_cont: [
    ["earlier", "Đã kiểm xong", "Trưa hôm ấy"],
    ["duration", "Kiểm nhiều giờ", "Trưa hôm ấy"],
  ],
  will_vs_be_going_to: [
    ["decision", "Quyết định ngay", "Sẽ gọi", true],
    ["plan", "Đã định trước", "Sẽ gọi", true],
  ],
  future_cont_vs_future_perf: [
    ["during", "Đang kiểm", "3 giờ mai", true],
    ["earlier", "Kiểm xong", "3 giờ mai", true],
  ],
};
const sequences: Scene[][] = [
  [
    ["then", "Xác nhận", "Xuất vé", true],
    ["then", "Tài xế đến", "Gọi điện", true],
    ["then", "Duyệt mẫu", "In nhãn", true],
  ],
  [
    ["earlier", "Xếp ghế xong", "Hội nghị", true],
    ["earlier", "Phòng sẵn sàng", "Khách đến", true],
  ],
  [
    ["earlier", "Đo thân nhiệt", "Bác sĩ đến"],
    ["earlier", "Tàu đi", "Tới ga"],
  ],
  [
    ["duration", "Từ khi mở cửa", "Đến nay"],
    ["duration", "Từ khi vào làm", "Đến nay"],
  ],
  [
    ["interrupt", "Đọc hồ sơ", "Chuông reo"],
    ["interrupt", "In chương trình", "Khách đến"],
  ],
  [
    ["change", "Trước · ca đêm", "Nay · ca sáng"],
    ["point", "Đã quen", "Bây giờ"],
    ["during", "Dần quen", "Bây giờ"],
    ["point", "Đã quen", "Tháng Tư"],
  ],
  [
    ["then", "Kiểm hàng", "Gửi đi"],
    ["then", "Ký biểu mẫu", "Lưu hồ sơ"],
  ],
  [
    ["parallel", "Đón khách", "In thẻ"],
    ["parallel", "Đóng gói", "In nhãn"],
  ],
  [
    ["then", "Kiểm xong", "Gửi báo cáo", true],
    ["then", "Kiểm số liệu", "Gửi báo cáo", true],
  ],
  [
    ["duration", "Từ khi cài đặt", "Đến nay"],
    ["duration", "Từ khi thay máy", "Đến nay"],
  ],
];
function Text({ value }: { value: string }) {
  return <InlineEnglish enabled="tense" text={value} />;
}

// Positions encode order and overlap only. The caption provides the same meaning without color.
function TimeRelation({ scene }: { scene: Scene }) {
  const [shape, a, b, future] = scene;
  const ref =
    shape === "during" ||
    shape === "interrupt" ||
    shape === "point" ||
    shape === "change"
      ? 150
      : shape === "decision"
        ? 60
        : shape === "plan"
          ? 144
          : 238;
  const point = (x: number, y = 28, planned = future) => (
    <circle
      cx={x}
      cy={y}
      r="6"
      stroke="currentColor"
      strokeWidth="2.5"
      fill={planned ? "var(--color-bg-surface)" : "currentColor"}
    />
  );
  const bar = (x: number, end: number, y = 28) => (
    <path
      d={`M${x} ${y}H${end}`}
      stroke="currentColor"
      strokeWidth="9"
      strokeLinecap="round"
      strokeDasharray={future ? "5 11" : undefined}
    />
  );
  const label: Record<Shape, string> = {
    habit: "Các lần lặp lại",
    point: "Sự kiện tại mốc",
    during: "Vạch là mốc nằm trong quá trình",
    earlier: "Chấm là việc hoàn tất, vạch là mốc đối chiếu",
    duration: "Khoảng thời gian đến mốc",
    then: "Việc trước rồi đến việc sau",
    parallel: "Phần hai thanh chồng nhau là lúc cả hai việc cùng diễn ra",
    interrupt: "Chấm là sự kiện xen vào, thanh là việc đang làm",
    change: "Thói quen cũ và hiện tại",
    decision: "Quyết định lúc nói",
    plan: "Quyết định trước lúc nói",
  };
  return (
    <figure
      data-time-relation={shape}
      className="rounded-lg bg-bg-page px-3 py-2"
    >
      <div className="flex items-start justify-between gap-3 text-sm font-semibold">
        <span>{a}</span>
        <span className="text-right">{b}</span>
      </div>
      <svg
        viewBox="0 0 300 58"
        className="mx-auto w-full max-w-xs text-primary"
        role="img"
        aria-label={
          a + " · " + label[shape] + " · " + b + (future ? " · dự kiến" : "")
        }
      >
        <path
          d="M9 49 H290 l-6 -4 m6 4 l-6 4"
          stroke="currentColor"
          className="text-text-secondary"
          strokeWidth="1.5"
          fill="none"
        />
        {!["parallel", "habit"].includes(shape) && (
          <path
            d={`M${ref} 5V50`}
            className="text-text-secondary"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
        )}
        {shape === "habit" &&
          [45, 115, 185, 255].map((x) => <g key={x}>{point(x)}</g>)}
        {shape === "point" && point(ref)}
        {shape === "during" && bar(55, 245)}
        {shape === "earlier" && (
          <>
            {point(70)}
            <path
              d="M82 28 H228 l-7 -5 m7 5 l-7 5"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeDasharray="4 3"
            />
          </>
        )}
        {shape === "duration" && (
          <>
            {bar(55, ref - 5)}
            {point(51)}
          </>
        )}
        {shape === "then" && (
          <>
            {point(60)}
            {point(ref)}
          </>
        )}
        {shape === "interrupt" && (
          <>
            {bar(48, 252, 34)}
            <g className="text-text-primary">{point(ref, 15)}</g>
          </>
        )}
        {shape === "parallel" && (
          <>
            {bar(45, 207, 16)}
            <g className="text-text-secondary">{bar(98, 255, 35)}</g>
          </>
        )}
        {shape === "change" && (
          <>
            {bar(22, 134)}
            <g className="text-text-secondary">{bar(166, 278)}</g>
          </>
        )}
        {(shape === "plan" || shape === "decision") && (
          <>
            {point(60, 28, false)}
            {point(252)}
          </>
        )}
      </svg>
      <figcaption className="text-xs leading-relaxed text-text-secondary">
        {future ? "Dự kiến · " : ""}
        {label[shape]}
        {shape === "decision" || shape === "plan" ? " · Vạch là lúc nói" : ""}
      </figcaption>
    </figure>
  );
}
function Switch({
  labels,
  active,
  select,
  name,
}: {
  labels: string[];
  active: number;
  select: (v: number) => void;
  name: string;
}) {
  return (
    <div role="group" aria-label={name} className="flex flex-wrap gap-1.5">
      {labels.map((label, i) => (
        <button
          type="button"
          key={label}
          aria-pressed={active === i}
          onClick={() => select(i)}
          className={
            "min-h-11 flex-1 rounded-lg border px-2 py-1 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary " +
            (active === i
              ? "border-primary bg-primary-subtle text-primary underline underline-offset-4"
              : "border-border-input text-text-secondary hover:bg-bg-page")
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}
function Example({
  item,
  recall,
}: {
  item: { en: string; vi: string };
  recall: boolean;
}) {
  return (
    <div key={item.en} className="space-y-1.5">
      <p
        lang="en"
        className="text-base font-semibold leading-relaxed sm:text-lg"
      >
        <HighlightedExample text={item.en} />
      </p>
      <RecallableTranslation textVi={item.vi} recallMode={recall} />
      <SemanticLegend text={item.en} />
    </div>
  );
}
export function TenseContrast({
  comp,
  recallMode,
}: {
  comp: TenseComparison;
  recallMode: boolean;
}) {
  const [i, set] = useState(0);
  const pair = comp.examplePairs?.[0],
    views = contrasts[comp.id];
  if (!pair || !views) return <p>{comp.explanation}</p>;
  const key = i === 0 ? "tenseA" : "tenseB";
  return (
    <div data-contrast={comp.id} className="space-y-2">
      <p>{comp.explanation}</p>
      <Switch
        name="Đổi góc nhìn"
        labels={[comp.table[0].tenseA, comp.table[0].tenseB]}
        active={i}
        select={set}
      />
      <div aria-live="polite" className="space-y-2">
        <TimeRelation scene={views[i]} />
        <p lang="en" className="text-sm font-semibold text-primary">
          {comp.pair[i]}
        </p>
        <Example
          item={i === 0 ? pair.exampleA : pair.exampleB}
          recall={recallMode}
        />
        <p className="text-sm leading-relaxed">
          <Text value={comp.table[1][key]} />
        </p>
      </div>
      {comp.toeicTrap && (
        <p className="border-l-2 border-primary pl-3 text-sm leading-relaxed">
          <Text value={comp.toeicTrap} />
        </p>
      )}
    </div>
  );
}
export function SequenceStudy({
  rule,
  index,
  recallMode,
  initial = 0,
}: {
  rule: SequenceOfTensesRule;
  index: number;
  recallMode: boolean;
  initial?: number;
}) {
  const list = [
    { en: rule.exampleEn, vi: rule.exampleVi },
    ...(rule.extraExamples ?? []),
  ];
  const [i, set] = useState(
    initial >= 0 && initial < list.length ? initial : 0
  );
  const scene = sequences[index]?.[i];
  const labels =
    index === 5
      ? ["Từng làm", "Đã quen", "Dần quen", "Danh từ"]
      : index === 8
        ? ["Nhấn đã xong", "Nêu thứ tự"]
        : list.map((_, j) => "Ví dụ " + (j + 1));
  return (
    <div className="space-y-2.5" data-sequence={index}>
      <p className="leading-relaxed">
        <Text value={rule.ruleVi} />
      </p>
      {list.length > 1 && (
        <Switch name="Chọn ví dụ" labels={labels} active={i} select={set} />
      )}
      <div aria-live="polite" className="space-y-2">
        {scene && <TimeRelation scene={scene} />}
        <Example item={list[i]} recall={recallMode} />
      </div>
      {rule.trapNote && (
        <p className="border-l-2 border-primary pl-3 text-sm leading-relaxed">
          <Text value={rule.trapNote} />
        </p>
      )}
    </div>
  );
}
export function DurationStudy({ recallMode }: { recallMode: boolean }) {
  const [i, set] = useState(0);
  const focus = i ? "since 8 a.m." : "for two hours";
  const en = "We have been here " + focus + ".";
  const spans = [
    { start: en.indexOf(focus), text: focus, role: "time" as const },
  ];
  return (
    <div data-duration-study className="space-y-3">
      <p>
        Bây giờ là 10 giờ sáng. Nhóm đến lúc 8 giờ và vẫn ở đây. Ta có thể kể
        cùng một sự việc theo hai cách.
      </p>
      <Switch
        name="Chọn cách đo"
        labels={["Bao lâu?", "Từ lúc nào?"]}
        active={i}
        select={set}
      />
      <div className="space-y-3" aria-live="polite">
        <figure className="rounded-xl bg-bg-page p-3 text-sm font-semibold">
          <div className="flex items-center justify-between gap-2">
            <span className={i ? "font-bold text-primary underline" : ""}>
              8 giờ
            </span>
            <span>10 giờ · bây giờ</span>
          </div>
          <div className="relative my-3 h-2 rounded-full bg-primary-subtle">
            <div
              className={
                i
                  ? "absolute -top-1 left-0 size-4 rounded-full bg-primary"
                  : "h-2 rounded-full bg-primary"
              }
            />
            <div className="absolute -top-1 right-0 h-4 border-l-2 border-text-primary" />
          </div>
          <figcaption className="text-center text-primary">
            {i ? "Điểm bắt đầu · 8 giờ" : "Khoảng thời gian · 2 giờ"}
          </figcaption>
        </figure>
        <p lang="en" className="text-lg font-semibold">
          <HighlightedExample text={en} semanticSpans={spans} />
        </p>
        <RecallableTranslation
          key={en}
          textVi={
            i
              ? "Chúng tôi ở đây từ 8 giờ sáng."
              : "Chúng tôi ở đây được hai giờ rồi."
          }
          recallMode={recallMode}
        />
        <p>
          <Text
            value={
              i
                ? "Since đánh dấu điểm bắt đầu. Xét cả điểm kết thúc để chọn thì cho vế chính."
                : "For đo độ dài. Một đợt làm việc đã kết thúc cũng dùng được for."
            }
          />
        </p>
      </div>
    </div>
  );
}
export function TenseTrap({ trap }: { trap: GrammarTrap }) {
  const bad = trap.badExample.split(" "),
    good = trap.goodExample.split(" ");
  let left = 0,
    right = 0;
  while (left < bad.length && bad[left] === good[left]) left++;
  while (
    right < Math.min(bad.length, good.length) - left &&
    bad.at(-1 - right) === good.at(-1 - right)
  )
    right++;
  return (
    <div data-tense-trap className="space-y-3">
      <p>
        <Text value={trap.trapDescription} />
      </p>
      <p className="font-medium">
        <Text value={trap.structure ?? ""} />
      </p>
      <div className="space-y-1 rounded-lg border border-border-default p-3">
        <p className="text-xs font-bold text-text-secondary">Chưa phù hợp</p>
        <p lang="en" className="leading-relaxed">
          {bad.slice(0, left).join(" ")}{" "}
          <del className="decoration-2">
            {bad.slice(left, bad.length - right).join(" ")}
          </del>{" "}
          {bad.slice(bad.length - right).join(" ")}
        </p>
        <p className="pt-2 text-xs font-bold text-primary">Cách sửa</p>
        <p lang="en" className="font-semibold leading-relaxed">
          <HighlightedExample text={trap.goodExample} />
        </p>
        <SemanticLegend text={trap.goodExample} />
      </div>
      <p className="text-sm leading-relaxed">
        <Text value={trap.contrast ?? ""} />
      </p>
      <p className="border-l-2 border-primary pl-3 text-sm leading-relaxed">
        <strong>Khi gặp câu mới · </strong>
        <Text value={trap.correctRule} />
      </p>
    </div>
  );
}
