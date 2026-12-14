"use client";

import {LearnSaveNotice} from "./learn-save-notice";

import { useMemo, useState, useSyncExternalStore } from "react";
import { parseLessonPart, buildLessonPartUrl } from "@/core/lesson-navigation";
import Link from "next/link";
import type { GrammarLesson, LessonMicroModule } from "@/core/grammarLessons";
import type { getRoadmapContextByTag } from "@/core/roadmap";
import {getExercisePrerequisite,WORD_FORMATION_BRIDGE} from "../lib/exercise-prerequisites";
import {InlineEnglish} from "./inline-english";
import { LessonExerciseList } from "@/features/learn/components/lesson-exercise-card";
import {getStudyModuleStats,moduleKey} from "../lib/study-completion";
import { useLearnTopicProgress, useProgressDraft } from "@/features/learn/lib/learn-progress-storage";
import { LessonHighlightsContext } from "./lesson-highlights-context";
import {
  CoreRuleSection,
  ModuleTheoryContent,
  QuickCheatSheetPanel,
} from "./lesson-theory-sections";
import { PracticeBridgeSection } from "./lesson-detail-cards";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LayoutList,
  RotateCcw,
  Target,
  Zap,
} from "lucide-react";

import { GrammarConceptPreview } from "./grammar-concept-preview";
import { LessonLearningPath, LessonPracticeLab } from "./lesson-practice-lab";
import { LessonTutor } from "./lesson-tutor";
import { LessonGuidedFlow } from "./lesson-guided-flow";

interface LessonDetailViewProps {
  lesson: GrammarLesson;
  modules: LessonMicroModule[];
  roadmapContext: ReturnType<typeof getRoadmapContextByTag>;
  highlightsBySentence: Record<string, string[]>;
}

export function LessonDetailView(props:LessonDetailViewProps){
 const search=useSyncExternalStore(subscribeUrlSearch,getUrlSearchSnapshot,getServerUrlSearchSnapshot);
 const reference=new URLSearchParams(search).get("view")==="reference";
 function navigate(part:number,step?:string,mode="guided"){
  const url=new URL(window.location.href);
  url.searchParams.set("part",String(part+1));
  if(step)url.searchParams.set("step",step);else url.searchParams.delete("step");
  if(mode==="reference")url.searchParams.set("view","reference");else url.searchParams.delete("view");
  url.hash="";
  const next=url.pathname+url.search;
  if(next!==window.location.pathname+window.location.search+window.location.hash){window.history.pushState(null,"",next);window.dispatchEvent(new PopStateEvent("popstate"));}
 }
 const part=parseLessonPart(search,props.modules.length),step=new URLSearchParams(search).get("step")??undefined;
 if(reference)return <div className="mx-auto max-w-6xl px-3 sm:px-6"><div className="sticky top-0 z-20 flex items-center justify-between border-b border-border-default bg-bg-page py-2"><span className="text-sm text-text-secondary">Chế độ tra cứu</span><button type="button" onClick={()=>{navigate(part,step);window.scrollTo(0,0)}} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-white">Trở lại học từng đoạn</button></div><LearnSaveNotice sticky/><LessonReferenceView {...props}/></div>;
 return <LessonHighlightsContext.Provider value={props.highlightsBySentence}><LessonGuidedFlow lesson={props.lesson} modules={props.modules} roadmapContext={props.roadmapContext} search={search} onNavigate={navigate} onReference={()=>navigate(part,step,"reference")}/></LessonHighlightsContext.Provider>;
}

function LessonReferenceView({
  lesson,
  modules,
  roadmapContext,
  highlightsBySentence,
}: LessonDetailViewProps) {
  const totalExercises = useMemo(
    () => modules.reduce((sum, m) => sum + m.exercises.length, 0),
    [modules]
  );

  return (
    <LessonHighlightsContext.Provider value={highlightsBySentence}>
      <article className="space-y-4 pt-2 pb-20 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* 1. Header & Breadcrumb (luôn nằm ngoài Suspense để DOM luôn chỉ có đúng 1 thẻ <h1>) */}
      <header className="studio-grammar space-y-1 border-b border-border-default pb-3">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 min-h-[44px] pr-2 -ml-1 px-1 rounded-lg text-[13px] font-medium text-[#475569] hover:text-[#0F172A] transition-colors focus:outline-hidden focus:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quay lại Lộ trình &amp; Lý thuyết</span>
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-text-secondary">{lesson.categoryVi}{roadmapContext ? ` · Bước ${roadmapContext.step.order}/16` : ""} · ~{lesson.estimatedMinutes} phút</p>
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-text-primary sm:text-[32px]">{lesson.titleVi}</h1>
          <p className="max-w-[68ch] text-sm leading-relaxed text-text-secondary">{lesson.taglineVi}</p>
          {roadmapContext && <details className="text-sm text-text-secondary"><summary className="min-h-11 cursor-pointer py-2 font-semibold studio-accent">Trọng tâm bài học</summary><p className="leading-relaxed">{roadmapContext.step.focusScope} — {roadmapContext.step.studyTip}</p></details>}
        </div>
      </header>

      <LessonModulesWorkspace
        lesson={lesson}
        modules={modules}
        roadmapContext={roadmapContext}
        totalExercises={totalExercises}
      />
      </article>
    </LessonHighlightsContext.Provider>
  );
}

function subscribeUrlSearch(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
}

function getUrlSearchSnapshot(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

function getServerUrlSearchSnapshot(): string {
  return "";
}

interface LessonModulesWorkspaceProps {
  lesson: GrammarLesson;
  modules: LessonMicroModule[];
  roadmapContext: ReturnType<typeof getRoadmapContextByTag>;
  totalExercises: number;
}

function LessonModulesWorkspace({
  lesson,
  modules,
  roadmapContext,
  totalExercises,
}: LessonModulesWorkspaceProps) {
  const searchRaw = useSyncExternalStore(
    subscribeUrlSearch,
    getUrlSearchSnapshot,
    getServerUrlSearchSnapshot
  );

  const draft = useProgressDraft();
  const activeModuleIndex = parseLessonPart(searchRaw, modules.length);
  const [viewAll, setViewAll] = useState<boolean>(true);
  const [mobileCheatSheetOpen, setMobileCheatSheetOpen] =
    useState<boolean>(false);

  const {
    solved: solvedMap,
    confirmedModules,confirmModule,
    recallMode,
    recordExerciseResult,
    clearExerciseResult,
    setRecallMode,
    resetProgress,
  } = useLearnTopicProgress(lesson.tagCode);

  const solvedCount = useMemo(
    () =>
      modules.reduce(
        (sum, mod) =>
          sum + mod.exercises.filter((ex) => ex.id in solvedMap).length,
        0
      ),
    [modules, solvedMap]
  );

  const correctSolvedCount = useMemo(
    () =>
      modules.reduce(
        (sum, mod) =>
          sum + mod.exercises.filter((ex) => solvedMap[ex.id]?.isCorrect).length,
        0
      ),
    [modules, solvedMap]
  );

  const currentModule = modules[activeModuleIndex] ?? modules[0];
  const exerciseProgressPct =
    totalExercises > 0
      ? Math.round((solvedCount / totalExercises) * 100)
      : 0;

  const handleSelectModule = (idx: number) => {
    if (idx < 0 || idx >= modules.length) return;
    const nextUrl = buildLessonPartUrl(window.location.href, idx);
    if (nextUrl !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.pushState(null, "", nextUrl);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    setViewAll(false);
    document.getElementById("lesson-module-start")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const firstUnsolvedModule = modules.findIndex(mod => !getStudyModuleStats(mod,{solved:solvedMap,recallMode,confirmedModules}).completed);
  const getModuleStats = (mod: LessonMicroModule) => {
    const done = mod.exercises.filter((ex) => ex.id in solvedMap).length;
    const correct = mod.exercises.filter(
      (ex) => solvedMap[ex.id]?.isCorrect
    ).length;
    const completed = getStudyModuleStats(mod,{solved:solvedMap,recallMode,confirmedModules}).completed;
    return { done, correct, total: mod.exercises.length, completed };
  };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-5 lg:items-start space-y-4 lg:space-y-0">
      {/* CỘT TRÁI: KHU VỰC HỌC TẬP CHÍNH (~65-72 ký tự/dòng trên Desktop) */}
      <div className="min-w-0 space-y-4">
        {/* Thanh điều hướng & công cụ gọn cho Mobile/Tablet (<1024px) */}
        <div id="lesson-module-start" tabIndex={-1} className="sr-only">Nội dung học phần {activeModuleIndex + 1}</div>
        <section
          aria-label="Điều hướng các học phần nhỏ trên di động"
          className="lg:hidden rounded-xl border border-border-default bg-white p-3 space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[12px] font-mono text-[#475569] tabular-nums">
              <span className="font-bold text-[#0F172A]">
                {viewAll
                  ? `Xem toàn bộ (${modules.length} phần)`
                  : `Học phần ${currentModule.partNumber}/${modules.length}`}
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                Bài tập: {solvedCount}/{totalExercises}
                {solvedCount > 0 ? ` (${correctSolvedCount} đúng)` : ""}
              </span>
            </div>

            {solvedCount > 0 && (
              <button
                type="button"
                disabled={!!draft}
                onClick={() => { if (window.confirm("Đặt lại toàn bộ tiến độ tự luyện của chủ điểm này trên thiết bị?")) resetProgress(); }}
                className="inline-flex items-center gap-1 min-h-11 px-2 rounded text-[11px] font-semibold text-[#475569] hover:text-[#BE123C] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>

          <div
            role="progressbar"
            aria-label="Tiến độ bài tập trong chủ điểm"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={exerciseProgressPct}
            className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-[#2563EB] transition-all duration-300"
              style={{
                width: `${exerciseProgressPct}%`,
              }}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="lesson-mobile-part" className="block text-xs font-semibold text-[#475569]">Chọn học phần</label>
            <select id="lesson-mobile-part" value={viewAll ? "all" : String(activeModuleIndex)} onChange={e => e.target.value === "all" ? setViewAll(true) : handleSelectModule(Number(e.target.value))} className="w-full min-h-11 rounded-lg border border-[#8190A6] bg-white px-3 text-base text-[#0F172A]">
              {modules.map((mod, idx) => <option key={mod.partNumber} value={idx}>{mod.partNumber}. {mod.titleVi} ({getModuleStats(mod).done}/{mod.exercises.length})</option>)}
              <option value="all">Xem toàn bộ học phần</option>
            </select>
            {firstUnsolvedModule >= 0 && firstUnsolvedModule !== activeModuleIndex && <button type="button" onClick={() => handleSelectModule(firstUnsolvedModule)} className="min-h-11 text-sm font-semibold text-[#2563EB] underline underline-offset-4">Tiếp tục phần chưa hoàn thành</button>}
            <p className="text-xs text-[#475569]">Tiến độ tự luyện trên thiết bị này, không phải điểm thành thạo.</p>
          </div>

          {/* Hàng công cụ học chủ động Mobile (touch target >= 44px) */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#F1F5F9]">
            <button
              type="button"
              aria-pressed={recallMode}
              onClick={() => setRecallMode(!recallMode)}
              className={`min-h-[44px] px-2 rounded-lg text-[11px] font-semibold border inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                recallMode
                  ? "bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]"
                  : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]"
              }`}
            >
              {recallMode ? (
                <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>Ẩn dịch</span>
            </button>

            <button
              type="button"
              aria-expanded={mobileCheatSheetOpen}
              onClick={() => setMobileCheatSheetOpen((v) => !v)}
              className={`min-h-[44px] px-2 rounded-lg text-[11px] font-semibold border inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                mobileCheatSheetOpen
                  ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                  : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]"
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Tra 5s</span>
            </button>

            <button
              type="button"
              aria-pressed={viewAll}
              onClick={() => setViewAll((v) => !v)}
              className={`min-h-[44px] px-2 rounded-lg text-[11px] font-semibold border inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                viewAll
                  ? "bg-[#0F172A] border-[#0F172A] text-white"
                  : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]"
              }`}
            >
              <LayoutList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{viewAll ? "Từng phần" : "1 trang"}</span>
            </button>
          </div>
        </section>

        {/* Ngăn tra nhanh dấu hiệu 5s khi mở trên Mobile */}
        {mobileCheatSheetOpen && (
          <div className="lg:hidden">
            <QuickCheatSheetPanel
              items={lesson.cheatSheet}
              onClose={() => setMobileCheatSheetOpen(false)}
            />
          </div>
        )}

        {/* Banner báo trạng thái Chế độ Ẩn dịch đang bật */}
        {recallMode && (
          <div
            aria-live="polite"
            className="px-3.5 py-2.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-between gap-2 text-[12px] text-[#2563EB]"
          >
            <div className="flex items-center gap-2">
              <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>Chế độ Ẩn dịch đang bật</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRecallMode(false)}
              className="shrink-0 font-semibold underline cursor-pointer px-1"
            >
              Hiện hết
            </button>
          </div>
        )}

          <details className="px-1"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-text-secondary">Các bước học và lối tắt</summary><LessonLearningPath/><Link href="/learn/playground" className="inline-flex min-h-11 items-center text-sm font-semibold text-text-secondary underline underline-offset-4">Phòng thực hành ngữ pháp →</Link></details>

        {!viewAll && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-default pb-2">
          <p className="text-sm font-semibold text-text-primary">Học phần {currentModule.partNumber}/{modules.length}</p>
          <span className="text-xs tabular-nums text-text-secondary">{getModuleStats(currentModule).done}/{currentModule.exercises.length} câu đã làm</span>
          {currentModule.exercises.length > 0 && <a href="#lesson-practice" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4">Đến bài tự luyện <ArrowRight className="size-4" aria-hidden="true"/></a>}
        </div>}
        <div id="lesson-observation" tabIndex={-1} className="studio-grammar scroll-mt-24">
          {viewAll ? <GrammarConceptPreview key={lesson.tagCode} tagCode={lesson.tagCode} compact recallMode={recallMode} discoveryId="lesson-discovery"/> :
            <details key={currentModule.partNumber} className="rounded-xl border border-border-default bg-white px-3">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-text-secondary">Xem minh họa tổng quan (tùy chọn)</summary>
              <div className="pb-3"><GrammarConceptPreview key={lesson.tagCode} tagCode={lesson.tagCode} compact recallMode={recallMode} discoveryId="lesson-discovery"/></div>
            </details>}
        </div>
        {/* Nội dung chính: Xem toàn bộ hoặc Xem từng Học phần nhỏ */}
        {viewAll ? (
          <div className="space-y-8">
            <div id="lesson-explanation" tabIndex={-1} className="scroll-mt-24"><CoreRuleSection
              lesson={lesson}
              defaultExpanded={true}
              key={`${lesson.tagCode}-core-all`}
            /></div>
            {modules.map((mod) => (
              <div key={mod.partNumber} className="space-y-5">
                <ModuleTheoryContent
                  lesson={lesson}
                  mod={mod}
                  recallMode={recallMode}
                />
                <PracticePrerequisiteCards tag={lesson.tagCode} mod={mod}/>
                 <LessonTutor key={lesson.tagCode+"-"+mod.index} tagCode={lesson.tagCode} module={mod}/>
                {mod === modules[0] && <LessonPracticeLab key={lesson.tagCode+"-all"} tagCode={lesson.tagCode} tenses={lesson.tensesDetail?.tenses}/>}
                <div id={mod === modules[0]?"lesson-practice":undefined} tabIndex={mod === modules[0]?-1:undefined} className="scroll-mt-24"><LessonExerciseList
                  exercises={mod.exercises}
                  solvedMap={solvedMap}
                  onExerciseSolved={recordExerciseResult}
                  onExerciseReset={clearExerciseResult}
                  title={`Bài tập Phần ${mod.partNumber}: ${mod.titleVi}`}
                /></div>
                <ModuleCompletionControl stats={getModuleStats(mod)} onConfirm={()=>confirmModule(moduleKey(mod))}/>
              </div>
            ))}
            <PracticeBridgeSection
              lesson={lesson}
              roadmapContext={roadmapContext}
              solvedCount={solvedCount}
              correctSolvedCount={correctSolvedCount}
              totalExercises={totalExercises}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Bản chất cốt lõi: Mở gọn ở Phần 1, thu gọn ở Phần 2+ để không phải cuộn lại */}
            <div id="lesson-explanation" tabIndex={-1} className="scroll-mt-24"><CoreRuleSection
              lesson={lesson}
              defaultExpanded={false}
              key={`${lesson.tagCode}-core-${activeModuleIndex === 0 ? "open" : "closed"}`}
            /></div>

            {/* Lý thuyết trọng tâm của học phần hiện tại */}
            <ModuleTheoryContent
              lesson={lesson}
              mod={currentModule}
              recallMode={recallMode}
              focused
            />

            <PracticePrerequisiteCards tag={lesson.tagCode} mod={currentModule}/>
            <LessonTutor key={lesson.tagCode+"-"+currentModule.index} tagCode={lesson.tagCode} module={currentModule}/>
            <LessonPracticeLab key={lesson.tagCode} tagCode={lesson.tagCode} tenses={lesson.tensesDetail?.tenses}/>

            {/* Bài tập thực hành ngay cho học phần hiện tại */}
            <div id="lesson-practice" tabIndex={-1} className="scroll-mt-24">
            <LessonExerciseList
              key={currentModule.partNumber}
              focused
              exercises={currentModule.exercises}
              solvedMap={solvedMap}
              onExerciseSolved={recordExerciseResult}
              onExerciseReset={clearExerciseResult}
              title={
                currentModule.kind === "summary_practice"
                  ? "Kiểm tra tổng hợp cuối bài"
                  : `Thực hành nhanh Phần ${currentModule.partNumber}`
              }
            />
            </div>
            <ModuleCompletionControl stats={getModuleStats(currentModule)} onConfirm={()=>confirmModule(moduleKey(currentModule))}/>

            {/* Thanh chuyển bước: 1 nút Primary duy nhất + nút Quay lại Secondary */}
            {activeModuleIndex < modules.length - 1 ? (
              <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {activeModuleIndex > 0 ? (
                  <button
                    type="button"
                    onClick={() => handleSelectModule(activeModuleIndex - 1)}
                    className="min-h-[44px] px-4 rounded-lg text-[14px] font-medium bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#8190A6] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Phần trước</span>
                  </button>
                ) : (
                  <span className="text-[13px] text-[#475569] self-center">
                    Nắm xong Phần 1 rồi tiếp tục nhé
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => handleSelectModule(activeModuleIndex + 1)}
                  className={`min-h-12 px-4 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${getModuleStats(currentModule).completed || !currentModule.exercises.length ? "bg-primary hover:bg-primary-hover text-white" : "border border-border-input bg-white text-primary hover:bg-primary-subtle"}`}
                >
                  <span>
                    Tiếp tục Phần {activeModuleIndex + 2}:{" "}
                    {modules[activeModuleIndex + 1]?.shortTitleVi}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {activeModuleIndex > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => handleSelectModule(activeModuleIndex - 1)}
                      className="min-h-[44px] px-4 rounded-lg text-[13px] font-medium bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#8190A6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Quay lại Phần {activeModuleIndex}</span>
                    </button>
                  </div>
                )}
                <PracticeBridgeSection
                  lesson={lesson}
                  roadmapContext={roadmapContext}
                  solvedCount={solvedCount}
                  correctSolvedCount={correctSolvedCount}
                  totalExercises={totalExercises}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* CỘT PHẢI (DESKTOP STICKY RAIL): Mục lục học phần + Ẩn dịch + Tra nhanh 5 giây */}
      <aside
        aria-label="Mục lục học phần và bảng tra nhanh"
        className="hidden lg:block sticky top-6 space-y-4"
      >
        {/* 1. Mục lục & Tiến độ tự học */}
        <section className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[12px] font-mono font-bold uppercase tracking-[0.08em] text-[#475569]">
              Mục lục bài học
            </h2>
            <span className="text-[12px] font-mono font-semibold text-[#0F172A] tabular-nums">
              {solvedCount}/{totalExercises} câu
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Tiến độ bài tập trong chủ điểm"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={exerciseProgressPct}
            className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-[#2563EB] transition-all duration-300"
              style={{
                width: `${exerciseProgressPct}%`,
              }}
            />
          </div>

          <p className="text-xs leading-relaxed text-[#475569]">Tiến độ tự luyện trên thiết bị này, không phải điểm thành thạo.</p>
          {firstUnsolvedModule >= 0 && firstUnsolvedModule !== activeModuleIndex && (
            <button type="button" onClick={() => handleSelectModule(firstUnsolvedModule)} className="w-full min-h-11 rounded-lg border border-[#8190A6] px-3 text-sm font-semibold text-[#2563EB] hover:bg-[#EFF6FF]">Tiếp tục phần chưa làm hết</button>
          )}
          <nav aria-label="Danh sách các học phần nhỏ" className="space-y-1.5">
            {modules.map((mod, idx) => {
              const isActive = !viewAll && idx === activeModuleIndex;
              const stats = getModuleStats(mod);

              return (
                <button
                  key={mod.partNumber}
                  type="button"
                  onClick={() => handleSelectModule(idx)}
                  aria-current={isActive ? "step" : undefined}
                  className={`w-full min-h-[44px] px-2.5 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#EFF6FF] border-[#2563EB] text-[#0F172A]"
                      : stats.completed
                      ? "bg-[#ECFDF5]/60 border-[#A7F3D0] text-[#0F172A] hover:bg-[#ECFDF5]"
                      : "bg-white border-transparent hover:bg-[#F8FAFC] hover:border-[#E2E8F0] text-[#475569]"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-6 h-6 rounded font-mono text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        isActive
                          ? "bg-[#2563EB] text-white"
                          : stats.completed
                          ? "bg-[#047857] text-white"
                          : "bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]"
                      }`}
                    >
                      {stats.completed ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        String(mod.partNumber).padStart(2, "0")
                      )}
                    </span>
                    <span
                      className={`text-[13px] leading-snug break-words ${
                        isActive ? "font-bold text-[#2563EB]" : "font-medium text-[#0F172A]"
                      }`}
                    >
                      {mod.titleVi}
                    </span>
                  </span>

                  <span
                    className={`text-[11px] font-mono tabular-nums shrink-0 ${
                      stats.completed ? "text-[#047857] font-semibold" : "text-[#475569]"
                    }`}
                  >
                    {stats.done}/{stats.total}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Công cụ học chủ động */}
          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <button
              type="button"
              aria-pressed={recallMode}
              onClick={() => setRecallMode(!recallMode)}
              className={`w-full min-h-[44px] px-3 py-2 rounded-lg border flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                recallMode
                  ? "bg-[#EFF6FF] border-[#2563EB]"
                  : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#8190A6]"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {recallMode ? (
                  <EyeOff
                    className="w-4 h-4 text-[#2563EB] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Eye
                    className="w-4 h-4 text-[#475569] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold text-[#0F172A]">
                    Chế độ Ẩn dịch
                  </span>
                  <span className="block text-[11px] text-[#475569] truncate">
                    Ẩn nghĩa ví dụ để tự dịch
                  </span>
                </span>
              </span>

              <span
                className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase shrink-0 ${
                  recallMode
                    ? "bg-[#2563EB] text-white"
                    : "bg-white text-[#475569] border border-[#E2E8F0]"
                }`}
              >
                {recallMode ? "BẬT" : "TẮT"}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={viewAll}
              onClick={() => setViewAll((v) => !v)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[12px] font-semibold text-[#0F172A] flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <LayoutList
                  className="w-4 h-4 text-[#475569]"
                  aria-hidden="true"
                />
                <span>
                  {viewAll ? "Chuyển sang từng phần ngắn" : "Xem toàn bộ 1 trang"}
                </span>
              </span>
            </button>

            {solvedCount > 0 && (
              <button
                type="button"
                disabled={!!draft}
                onClick={() => { if (window.confirm("Đặt lại toàn bộ tiến độ tự luyện của chủ điểm này trên thiết bị?")) resetProgress(); }}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg text-[12px] font-medium text-[#475569] hover:text-[#BE123C] hover:bg-[#FFF1F2] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Đặt lại tiến độ tự luyện</span>
              </button>
            )}
          </div>
        </section>

        {/* 2. Ngăn Tra nhanh Dấu hiệu 5 giây (giảm Split-Attention khi đọc & làm bài) */}
        <QuickCheatSheetPanel items={lesson.cheatSheet} defaultOpen={false} />

        {/* 3. Lối tắt luyện đề Part 5 chính thức */}
        <Link
          href={`/practice/new?topic=${lesson.tagCode}`}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#8190A6] text-[13px] font-semibold flex items-center justify-between gap-2 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
            <span>Làm đề Part 5 chủ điểm này</span>
          </span>
          <ArrowRight className="w-4 h-4 text-[#475569]" aria-hidden="true" />
        </Link>
      </aside>
    </div>
  );
}

function PracticePrerequisiteCards({tag,mod}:{tag:string;mod:import("@/core/grammarLessons").LessonMicroModule}){
 const items=[tag==="word_form"&&mod.kind==="summary_practice"?WORD_FORMATION_BRIDGE:undefined,getExercisePrerequisite(tag,mod)].filter(x=>x!==undefined);
 return items.length?<div className="space-y-3">{items.map(item=><section key={item.title} className="space-y-2 rounded-xl border border-border-default bg-white p-4"><h3 className="font-bold">{item.title}</h3>{item.body.split(/\n\s*\n/).map((part,i)=><p className="text-sm leading-relaxed" key={i}><InlineEnglish text={part} enabled="grammar"/></p>)}</section>)}</div>:null;
}

function ModuleCompletionControl({stats,onConfirm}:{stats:{done:number;correct:number;total:number;completed:boolean};onConfirm:()=>void}){
 const draft = useProgressDraft();
 if (stats.completed && draft) return <p role="status">Đã làm đủ · Chờ xác nhận lưu học phần</p>;
 return <div className="rounded-lg border border-border-default bg-white p-3 space-y-2"><p className="text-sm">{stats.completed?"✓ Đã học xong"+(stats.correct<stats.done?" · Cần củng cố":""):stats.done===stats.total?"Nếu đã học lý thuyết và xem lời giải, xác nhận hoàn thành học phần.":"Còn "+(stats.total-stats.done)+" câu chưa làm."}</p>{!stats.completed&&stats.done===stats.total&&<button type="button" className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-white" onClick={onConfirm}>Đánh dấu đã học xong</button>}</div>;
}
