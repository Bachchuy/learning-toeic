import { describe, expect, it } from "vitest";
import { buildDailyLearningPlan } from "./daily-learning";
import { buildLearningRoadmap, ROADMAP_STEPS } from "./roadmap";

const base = { roadmap: buildLearningRoadmap([], 650), dueCards: 0, reviewedToday: 0, masteryAvailable: true };

describe("Daily learning recommendation", () => {
  it("starts a new learner with theory and offers practice", () => {
    const plan = buildDailyLearningPlan(base);
    expect(plan.primary.kind).toBe("learn");
    expect(plan.primary.href).toBe("/learn/word_form");
    expect(plan.alternatives.some(t => t.kind === "practice")).toBe(true);
  });
  it("prioritizes a bounded FSRS session", () => {
    const plan = buildDailyLearningPlan({ ...base, dueCards: 120 });
    expect(plan.primary.href).toBe("/review?limit=15");
    expect(plan.alternatives.some(t => t.kind === "learn")).toBe(true);
  });
  it("never requests more cards than currently due", () => {
    expect(buildDailyLearningPlan({ ...base, dueCards: 3 }).primary.href).toBe("/review?limit=3");
  });
  it("uses the remaining daily priority budget", () => {
    expect(buildDailyLearningPlan({ ...base, dueCards: 50, reviewedToday: 12 }).primary.href).toBe("/review?limit=3");
  });
  it("does not let a large review backlog monopolize the primary action", () => {
    const plan = buildDailyLearningPlan({ ...base, dueCards: 120, reviewedToday: 15 });
    expect(plan.primary.kind).toBe("learn");
    expect(plan.alternatives.some(t => t.kind === "review")).toBe(true);
  });
  it("does not invent a review count or claim a daily budget when activity is unknown", () => {
    expect(buildDailyLearningPlan({ ...base, dueCards: 20, reviewedToday: null }).primary.kind).toBe("learn");
    expect(buildDailyLearningPlan({ ...base, dueCards: null }).alternatives.some(t => t.kind === "review")).toBe(false);
  });
  it("avoids an invented mastery diagnosis on errors", () => {
    expect(buildDailyLearningPlan({ ...base, masteryAvailable: false }).primary.kind).toBe("browse");
  });
  it("recommends practice for a weak topic with observed attempts", () => {
    const roadmap = buildLearningRoadmap([{tagCode:"word_form",totalAttempts:8,correctAttempts:2,masteryPercentage:20,masteryLabel:"needs_review"}],650);
    expect(buildDailyLearningPlan({...base,roadmap}).primary.kind).toBe("practice");
  });
  it("recommends more practice when the sample is insufficient", () => {
    const roadmap = buildLearningRoadmap([{tagCode:"word_form",totalAttempts:2,correctAttempts:1,masteryPercentage:20,masteryLabel:"insufficient"}],650);
    expect(buildDailyLearningPlan({...base,roadmap}).primary.kind).toBe("practice");
  });
  it("explains practice using the actual recent window, not lifetime accuracy", () => {
    const roadmap = buildLearningRoadmap([{tagCode:"word_form",totalAttempts:100,correctAttempts:90,masteryPercentage:20,masteryLabel:"needs_review"}],650);
    const plan=buildDailyLearningPlan({...base,roadmap,topicEvidence:{word_form:{total:20,correct:7}},availableQuestions:{word_form:8}});
    expect(plan.primary.kind).toBe("practice");
    expect(plan.primary.reason).toContain("7/20 lượt gần nhất đúng; 13 lượt sai");
    expect(plan.primary.href).toBe("/practice/new?topic=word_form&count=5");
  });
  it("does not recommend practice when selected topic has no available items", () => {
    const roadmap = buildLearningRoadmap([{tagCode:"word_form",totalAttempts:8,correctAttempts:2,masteryPercentage:20,masteryLabel:"needs_review"}],650);
    const plan=buildDailyLearningPlan({...base,roadmap,availableQuestions:{word_form:0}});
    expect(plan.primary.href).toBe("/learn/word_form");
    expect(plan.primary.reason).toContain("không còn câu Part 5");
    expect(plan.alternatives.some(t=>t.kind==="practice")).toBe(false);
  });
  it("distinguishes unavailable inventory from exhausted inventory", () => {
    const roadmap = buildLearningRoadmap([{tagCode:"word_form",totalAttempts:8,correctAttempts:2,masteryPercentage:20,masteryLabel:"needs_review"}],650);
    const plan=buildDailyLearningPlan({...base,roadmap,availableQuestions:null});
    expect(plan.primary.reason).toContain("Chưa kiểm tra được kho");
    expect(plan.alternatives.some(t=>t.kind==="practice")).toBe(false);
  });
  it("reports a short available session rather than promising ten questions", () => {
    const roadmap = buildLearningRoadmap([{tagCode:"word_form",totalAttempts:2,correctAttempts:1,masteryPercentage:20,masteryLabel:"insufficient"}],650);
    const plan=buildDailyLearningPlan({...base,roadmap,availableQuestions:{word_form:3}});
    expect(plan.primary.action).toBe("Luyện 3 câu");
    expect(plan.primary.href).toBe("/practice/new?topic=word_form&count=5");
  });
  it("suggests a mock exam after the target stages clear without asserting a score", () => {
    const roadmap=buildLearningRoadmap(ROADMAP_STEPS.filter(s=>s.stageId==="stage-1").map(s=>({tagCode:s.tagCode,totalAttempts:10,correctAttempts:8,masteryPercentage:60,masteryLabel:"proficient"})),300);
    expect(roadmap.isAllCleared).toBe(false);
    const plan=buildDailyLearningPlan({...base,roadmap});
    expect(plan.primary.kind).toBe("exam");
    expect(plan.primary.reason).toContain("không phải dự đoán điểm TOEIC");
  });
  it("preserves bounded FSRS priority even when grammar inventory is unavailable", () => {
    expect(buildDailyLearningPlan({...base,dueCards:4,availableQuestions:null}).primary.href).toBe("/review?limit=4");
  });
  it("offers exam simulation when all topics are mastered", () => {
    const roadmap = buildLearningRoadmap(ROADMAP_STEPS.map(s=>({tagCode:s.tagCode,totalAttempts:20,correctAttempts:20,masteryPercentage:95,masteryLabel:"mastered"})),850);
    const plan = buildDailyLearningPlan({...base,roadmap});
    expect(plan.primary.kind).toBe("exam");
    expect(new Set([plan.primary.href,...plan.alternatives.map(t=>t.href)]).size).toBe(plan.alternatives.length+1);
  });
});
