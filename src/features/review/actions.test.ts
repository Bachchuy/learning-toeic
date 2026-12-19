import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGetOptionalUser = vi.fn();
const mockCreateAdminClient = vi.fn();
const mockTrackEventAction = vi.fn();

vi.mock("@/shared/auth", () => ({
  getOptionalUser: () => mockGetOptionalUser(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => mockCreateAdminClient(),
}));

vi.mock("@/features/practice/actions", () => ({
  trackEventAction: (...args: unknown[]) => mockTrackEventAction(...args),
}));

import { getReviewCardsAction, submitCardRatingAction } from "./actions";
import {normalizeReviewTopic} from "@/core/review-scope";

interface NotebookFixture {
  id: string;
  user_id: string;
  name: string;
}

interface ReviewCardFixture {
  id: string;
  vocab_entry_id: string;
  user_id: string;
  state: number;
  stability: number;
  difficulty: number;
  due: string;
  last_review: string | null;
  reps: number;
  lapses: number;
  vocab_entries: {
    id: string;
    word: string;
    lemma: string;
    meaning: string;
    context_sentence: string;
    context_translation?: string;
    part_of_speech?: string;
    phonetic?: string;
    metadata?: {
      topic?: string;
      audio_url?: string;
      phonetic?: string;
    };
    notebook_id: string | null;
  };
}

interface FilterOp {
  op: "eq" | "neq" | "lte" | "gt" | "or";
  column: string;
  value: unknown;
}

interface RecordedQuery {
  table: string;
  head: boolean;
  singleMode: "none" | "single" | "maybeSingle";
  filters: FilterOp[];
  orderColumn?: string;
  limitValue?: number;
}

function getFieldValue(row: NotebookFixture | ReviewCardFixture, column: string): unknown {
  if (column === "id") return row.id;
  if (column === "user_id") return row.user_id;
  if (column === "name" && "name" in row) return row.name;
  if (!("vocab_entries" in row)) return undefined;
  if (column === "due") return row.due;
  if (column === "state") return row.state;
  if (column === "last_review") return row.last_review;
  if (column === "vocab_entries.notebook_id") return row.vocab_entries.notebook_id;
  if (column === "vocab_entries.review_topic") {
    return normalizeReviewTopic(row.vocab_entries.metadata?.topic);
  }
  return undefined;
}

function createMockSupabase(fixtures: {
  notebooks: NotebookFixture[];
  reviewCards: ReviewCardFixture[];
}) {
  const recordedQueries: RecordedQuery[] = [];

  const from = (table: string) => {
    const state: RecordedQuery = {
      table,
      head: false,
      singleMode: "none",
      filters: [],
    };

    const execute = async (): Promise<{
      data: unknown;
      count?: number | null;
      error: null;
    }> => {
      recordedQueries.push({
        ...state,
        filters: [...state.filters],
      });

      const sourceRows: Array<NotebookFixture | ReviewCardFixture> =
        table === "notebooks" ? fixtures.notebooks : fixtures.reviewCards;

      let matched = sourceRows.filter((row) =>
        state.filters.every((f) => {
          const val = getFieldValue(row, f.column);
          if (f.op === "eq") return val === f.value;
          if (f.op === "neq") return val !== null && val !== f.value;
          if (f.op === "or") {
            const match = String(f.value).match(/^notebook_id\.is\.null,notebook_id\.neq\.(.+)$/);
            if (!match) throw new Error("Unsupported mock filter");
            return val === null || val !== match[1];
          }
          if (f.op === "lte") return String(val ?? "") <= String(f.value ?? "");
          if (f.op === "gt") return String(val ?? "") > String(f.value ?? "");
          return true;
        })
      );

      if (state.orderColumn === "due") {
        matched = [...matched].sort((a, b) =>
          String(getFieldValue(a, "due") ?? "").localeCompare(
            String(getFieldValue(b, "due") ?? "")
          )
        );
      } else if (state.orderColumn === "last_review") {
        matched = [...matched].sort((a, b) => {
          const av = getFieldValue(a, "last_review");
          const bv = getFieldValue(b, "last_review");
          if (!av && !bv) return 0;
          if (!av) return -1;
          if (!bv) return 1;
          return String(av).localeCompare(String(bv));
        });
      }

      if (typeof state.limitValue === "number") {
        matched = matched.slice(0, state.limitValue);
      }

      if (state.head) {
        return { data: null, count: matched.length, error: null };
      }
      if (state.singleMode === "single" || state.singleMode === "maybeSingle") {
        return { data: matched[0] ?? null, error: null };
      }
      return { data: matched, error: null };
    };

    const builder = {
      select: (_columns?: string, opts?: { count?: string; head?: boolean }) => {
        if (opts?.head) {
          state.head = true;
        }
        return builder;
      },
      eq: (column: string, value: unknown) => {
        state.filters.push({ op: "eq", column, value });
        return builder;
      },
      neq: (column: string, value: unknown) => {
        state.filters.push({ op: "neq", column, value });
        return builder;
      },
      or: (filter: string, options?: { referencedTable?: string }) => {
        state.filters.push({ op: "or", column: options?.referencedTable ? options.referencedTable + ".notebook_id" : "notebook_id", value: filter });
        return builder;
      },
      lte: (column: string, value: unknown) => {
        state.filters.push({ op: "lte", column, value });
        return builder;
      },
      gt: (column: string, value: unknown) => {
        state.filters.push({ op: "gt", column, value });
        return builder;
      },
      order: (column: string) => {
        state.orderColumn = column;
        return builder;
      },
      limit: (count: number) => {
        state.limitValue = count;
        return builder;
      },
      single: () => {
        state.singleMode = "single";
        return execute();
      },
      maybeSingle: () => {
        state.singleMode = "maybeSingle";
        return execute();
      },
      then: <TResult1 = unknown, TResult2 = never>(
        onfulfilled?:
          | ((value: { data: unknown; count?: number | null; error: null }) => TResult1 | PromiseLike<TResult1>)
          | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
      ) => execute().then(onfulfilled ?? undefined, onrejected ?? undefined),
    };

    return builder;
  };

  return {
    supabase: { from },
    recordedQueries,
  };
}

function makeCardFixture(overrides: {
  id: string;
  word: string;
  meaning: string;
  notebookId: string | null;
  topic: string;
  due: string;
}): ReviewCardFixture {
  return {
    id: overrides.id,
    vocab_entry_id: `ve-${overrides.id}`,
    user_id: "user-1",
    state: 2,
    stability: 4,
    difficulty: 5,
    due: overrides.due,
    last_review: "2025-01-01T00:00:00.000Z",
    reps: 1,
    lapses: 0,
    vocab_entries: {
      id: `ve-${overrides.id}`,
      word: overrides.word,
      lemma: overrides.word,
      meaning: overrides.meaning,
      context_sentence: `Example with ${overrides.word}.`,
      part_of_speech: "noun",
      phonetic: "/tɛst/",
      metadata: {
        topic: overrides.topic,
        phonetic: "/tɛst/",
      },
      notebook_id: overrides.notebookId,
    },
  };
}

const DEFAULT_NOTEBOOKS: NotebookFixture[] = [
  { id: "nb-it", user_id: "user-1", name: "Từ vựng Tiếng Anh IT & Công Nghệ" },
  { id: "nb-toeic", user_id: "user-1", name: "600 Essential Words" },
];

describe("review mutation — no phantom success",()=>{
  it("rejects assisted positive ratings before accessing authentication or RPC",async()=>{
    mockGetOptionalUser.mockClear();
    mockCreateAdminClient.mockClear();
    for(const evidence of ["typed-miss","typed-assisted","flashcard-assisted"] as const){
      expect((await submitCardRatingAction("card-1",3,1,evidence)).success).toBe(false);
    }
    expect(mockGetOptionalUser).not.toHaveBeenCalled();
    expect(mockCreateAdminClient).not.toHaveBeenCalled();
  });
  it("rejects stale and future reviews before accessing the trusted RPC",async()=>{
    const card=makeCardFixture({id:"card-1",word:"hotel",meaning:"khách sạn",notebookId:null,topic:"Travel",due:"2099-01-01T00:00:00.000Z"});
    const mock=createMockSupabase({notebooks:DEFAULT_NOTEBOOKS,reviewCards:[card]});
    mockGetOptionalUser.mockResolvedValue({user:{id:"user-1"},supabase:mock.supabase});
    mockCreateAdminClient.mockClear();
    expect((await submitCardRatingAction("card-1",3,0,"typed-exact")).success).toBe(false);
    expect((await submitCardRatingAction("card-1",3,1,"typed-exact")).success).toBe(false);
    expect(mockCreateAdminClient).not.toHaveBeenCalled();
  });
  it("sends the persisted step and expected version to the new RPC",async()=>{
    const card={...makeCardFixture({id:"card-1",word:"hotel",meaning:"khách sạn",notebookId:null,topic:"Travel",due:"2020-01-01T00:00:00.000Z"}),state:0,reps:0,stability:0,difficulty:0,last_review:null,learning_steps:0};
    const mock=createMockSupabase({notebooks:DEFAULT_NOTEBOOKS,reviewCards:[card]});
    mockGetOptionalUser.mockResolvedValue({user:{id:"user-1"},supabase:mock.supabase});
    const rpc=vi.fn().mockResolvedValue({data:{success:true},error:null});
    mockCreateAdminClient.mockReturnValue({rpc});
    const res=await submitCardRatingAction("card-1",3,0,"typed-exact");
    expect(res.success).toBe(true);
    expect(rpc).toHaveBeenCalledWith("record_card_review_v2",expect.objectContaining({p_expected_reps:0,p_new_reps:1,p_new_learning_steps:1,p_new_state:1}));
  });
  it("preserves committed success when analytics throws and maps CAS errors without leaking SQL details",async()=>{
    const card={...makeCardFixture({id:"card-1",word:"hotel",meaning:"khách sạn",notebookId:null,topic:"Travel",due:"2020-01-01T00:00:00.000Z"}),state:0,reps:0,stability:0,difficulty:0,last_review:null,learning_steps:0};
    const mock=createMockSupabase({notebooks:DEFAULT_NOTEBOOKS,reviewCards:[card]});
    mockGetOptionalUser.mockResolvedValue({user:{id:"user-1"},supabase:mock.supabase});
    const rpc=vi.fn().mockResolvedValueOnce({data:{success:true},error:null}).mockResolvedValueOnce({data:{success:false,error:"STALE_CARD"},error:null}).mockResolvedValueOnce({data:null,error:{code:"XX000",message:"private SQL detail"}});
    mockCreateAdminClient.mockReturnValue({rpc});
    mockTrackEventAction.mockRejectedValueOnce(new Error("telemetry offline"));
    expect(await submitCardRatingAction("card-1",3,0,"typed-exact")).toMatchObject({success:true,nextDue:expect.any(String)});
    expect(await submitCardRatingAction("card-1",3,0,"typed-exact")).toEqual({success:false,error:"Thẻ đã được cập nhật. Hãy tải lại phiên."});
    expect((await submitCardRatingAction("card-1",3,0,"typed-exact")).error).not.toContain("private SQL detail");
  });
  it("does not report a calculated schedule or log analytics when the legacy RPC returns an idempotent no-op",async()=>{
    const card=makeCardFixture({id:"card-1",word:"hotel",meaning:"khách sạn",notebookId:null,topic:"Travel",due:"2020-01-01T00:00:00.000Z"});
    const mock=createMockSupabase({notebooks:DEFAULT_NOTEBOOKS,reviewCards:[card]});
    mockGetOptionalUser.mockResolvedValue({user:{id:"user-1"},supabase:mock.supabase});
    const rpc=vi.fn().mockResolvedValue({data:{success:true,idempotent:true},error:null});
    mockCreateAdminClient.mockReturnValue({rpc});
    mockTrackEventAction.mockClear();
    const result=await submitCardRatingAction("card-1",3,1,"typed-exact");
    expect(result.success).toBe(false);
    expect(result.nextDue).toBeUndefined();
    expect(mockTrackEventAction).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});

describe("review server actions — strict due scope and explicit free practice", () => {
  it("separates new enrollment from scheduled due cards and caps new batches",async()=>{
    const card=makeCardFixture({id:"due",word:"hotel",meaning:"khách sạn",notebookId:null,topic:"Travel",due:"2020-01-01T00:00:00.000Z"});
    const fresh=Array.from({length:25},(_,i)=>({...card,id:`new-${i}`,state:0,reps:0,last_review:null}));
    const mock=createMockSupabase({notebooks:DEFAULT_NOTEBOOKS,reviewCards:[card,...fresh]});
    mockGetOptionalUser.mockResolvedValue({user:{id:"user-1"},supabase:mock.supabase});
    expect((await getReviewCardsAction({limit:100})).cards.map(c=>c.id)).toEqual(["due"]);
    const newSession=await getReviewCardsAction({newOnly:true,limit:100});
    expect(newSession.cards).toHaveLength(20);expect(newSession.cards.every(c=>c.state===0)).toBe(true);
    expect((await getReviewCardsAction({studyAll:true,newOnly:true,limit:100})).cards).toHaveLength(26);
  });
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("keeps stored lexical sense and suppresses template metadata rather than replacing it",async()=>{
    const base=makeCardFixture({id:"sense",word:"bank",meaning:"Bờ sông",notebookId:null,topic:"Travel",due:"2020-01-01T00:00:00.000Z"});
    const card={...base,vocab_entries:{...base.vocab_entries,part_of_speech:undefined,phonetic:undefined,metadata:{topic:"Travel",detailed_explanation:"Thuật ngữ chuyên môn",synonyms:["factor","element","aspect","component"],collocations:["bank loan"]}}};
    const mock=createMockSupabase({notebooks:DEFAULT_NOTEBOOKS,reviewCards:[card]});
    mockGetOptionalUser.mockResolvedValue({user:{id:"user-1"},supabase:mock.supabase});
    const result=await getReviewCardsAction();
    expect(result.cards[0]).toMatchObject({meaning:"Bờ sông",part_of_speech:"",phonetic:"",metadata:{topic:"Travel"}});
    expect(result.cards[0].metadata?.collocations).toBeUndefined();
    expect(result.cards[0].metadata?.detailed_explanation).toBeUndefined();
  });
  it("uses normalized topic for missing, blank and padded labels in all query paths",async()=>{
    const make=(id:string,topic:string,due="2020-01-01T00:00:00.000Z")=>makeCardFixture({id,word:id,meaning:"fixture",notebookId:null,topic,due});
    const missing=make("missing","");delete missing.vocab_entries.metadata?.topic;
    const mock=createMockSupabase({notebooks:DEFAULT_NOTEBOOKS,reviewCards:[missing,make("blank"," \t "),make("general"," Chung "),make("travel"," Travel "),make("future"," Travel ","2099-01-01T00:00:00.000Z")]});
    mockGetOptionalUser.mockResolvedValue({user:{id:"user-1"},supabase:mock.supabase});
    const common=await getReviewCardsAction({topic:"Chung"});
    expect(common.totalCardsCount).toBe(3);expect(common.cards).toHaveLength(3);
    const travel=await getReviewCardsAction({topic:"Travel"});
    expect(travel.totalCardsCount).toBe(2);expect(travel.cards.map(c=>c.id)).toEqual(["travel"]);
    expect((await getReviewCardsAction({topic:" Travel ",studyAll:true})).cards).toHaveLength(2);
    expect(normalizeReviewTopic(null)).toBe("Chung");expect(normalizeReviewTopic(7)).toBe("Chung");
  });
  it("excludes IT cards from due and upcoming queries without implicit practice", async () => {
    const itCard = makeCardFixture({
      id: "card-it-api",
      word: "endpoint",
      meaning: "điểm cuối API",
      notebookId: "nb-it",
      topic: "API",
      due: "2099-05-10T08:00:00.000Z",
    });

    const mock = createMockSupabase({
      notebooks: DEFAULT_NOTEBOOKS,
      reviewCards: [itCard],
    });
    mockGetOptionalUser.mockResolvedValue({
      user: { id: "user-1" },
      supabase: mock.supabase,
    });

    const res = await getReviewCardsAction({
      topic: "API",
      limit: 15,
      studyAll: false,
      excludeDeck: "it-vocab",
    });

    expect(res.cards).toEqual([]);
    expect(res.totalCardsCount).toBe(0);
    expect(res.nextDueFormatted).toBeUndefined();

    const reviewCardQueries = mock.recordedQueries.filter(
      (q) => q.table === "review_cards" && !q.head
    );
    // Initial due query and upcoming query only.
    expect(reviewCardQueries).toHaveLength(2);
    for (const query of reviewCardQueries) {
      expect(query.filters).toContainEqual({
        op: "or",
        column: "vocab_entries.notebook_id",
        value: "notebook_id.is.null,notebook_id.neq.nb-it",
      });
    }
  });

  it("does not silently return future non-IT cards in a due-only topic", async () => {
    const itCard = makeCardFixture({
      id: "card-it-shared",
      word: "payload",
      meaning: "tải trọng dữ liệu",
      notebookId: "nb-it",
      topic: "API",
      due: "2099-05-10T08:00:00.000Z",
    });
    const toeicCard = makeCardFixture({
      id: "card-toeic-shared",
      word: "integration",
      meaning: "tích hợp",
      notebookId: "nb-toeic",
      topic: "API",
      due: "2099-06-15T10:30:00.000Z",
    });

    const mock = createMockSupabase({
      notebooks: DEFAULT_NOTEBOOKS,
      reviewCards: [itCard, toeicCard],
    });
    mockGetOptionalUser.mockResolvedValue({
      user: { id: "user-1" },
      supabase: mock.supabase,
    });

    const res = await getReviewCardsAction({
      topic: "API",
      limit: 15,
      studyAll: false,
      excludeDeck: "it-vocab",
    });

    expect(res.totalCardsCount).toBe(1);
    expect(res.cards).toEqual([]);
    expect(res.nextDueFormatted).toBeDefined();
    const practice=await getReviewCardsAction({topic:"API",limit:15,studyAll:true,excludeDeck:"it-vocab"});
    expect(practice.cards.map(c=>c.id)).toEqual(["card-toeic-shared"]);
    expect(practice.cards[0]?.previews?.map(p=>p.intervalText)).toEqual(Array(4).fill("Không đổi lịch"));
  });

  it("excludes IT cards even when selecting the IT notebook explicitly", async () => {
    const itCard = makeCardFixture({
      id: "card-it-nb",
      word: "deployment",
      meaning: "triển khai",
      notebookId: "nb-it",
      topic: "DevOps",
      due: "2099-05-10T08:00:00.000Z",
    });

    const mock = createMockSupabase({
      notebooks: DEFAULT_NOTEBOOKS,
      reviewCards: [itCard],
    });
    mockGetOptionalUser.mockResolvedValue({
      user: { id: "user-1" },
      supabase: mock.supabase,
    });

    const res = await getReviewCardsAction({
      notebookId: "nb-it",
      limit: 15,
      studyAll: false,
      excludeDeck: "it-vocab",
    });

    expect(res.cards).toEqual([]);
    expect(res.totalCardsCount).toBe(0);
    expect(res.nextDueFormatted).toBeUndefined();
  });

  it("ignores earlier due dates from excluded IT cards in the upcoming-date query", async () => {
    const itDueIso = "2099-03-10T02:00:00.000Z";
    const toeicDueIso = "2099-06-15T10:30:00.000Z";

    const expectedToeicDue = new Date(toeicDueIso).toLocaleString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    const unexpectedItDue = new Date(itDueIso).toLocaleString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    const mock = createMockSupabase({
      notebooks: DEFAULT_NOTEBOOKS,
      reviewCards: [
        makeCardFixture({
          id: "card-it-soon",
          word: "webhook",
          meaning: "cổng gọi lại",
          notebookId: "nb-it",
          topic: "API",
          due: itDueIso,
        }),
        makeCardFixture({
          id: "card-toeic-later",
          word: "invoice",
          meaning: "hóa đơn",
          notebookId: "nb-toeic",
          topic: "Accounting",
          due: toeicDueIso,
        }),
      ],
    });
    mockGetOptionalUser.mockResolvedValue({
      user: { id: "user-1" },
      supabase: mock.supabase,
    });

    const res = await getReviewCardsAction({
      limit: 15,
      studyAll: false,
      excludeDeck: "it-vocab",
    });

    expect(res.cards).toEqual([]);
    expect(res.totalCardsCount).toBe(1);
    expect(res.nextDueFormatted).toBe(expectedToeicDue);
    expect(res.nextDueFormatted).not.toBe(unexpectedItDue);
  });

  it("keeps unassigned due cards when excluding IT", async () => {
    const mock = createMockSupabase({
      notebooks: DEFAULT_NOTEBOOKS,
      reviewCards: [
        makeCardFixture({id:"it",word:"server",meaning:"máy chủ",notebookId:"nb-it",topic:"IT",due:"2000-01-01T00:00:00Z"}),
        makeCardFixture({id:"personal",word:"letter",meaning:"thư",notebookId:null,topic:"Chung",due:"2000-01-01T00:00:00Z"}),
      ],
    });
    mockGetOptionalUser.mockResolvedValue({user:{id:"user-1"},supabase:mock.supabase});
    const result = await getReviewCardsAction({excludeDeck:"it-vocab"});
    expect(result.totalCardsCount).toBe(1);
    expect(result.cards.map(c=>c.id)).toEqual(["personal"]);
  });

  it("returns IT cards in explicit free practice when excludeDeck is not set", async () => {
    const itCard = makeCardFixture({
      id: "card-it-opt-in",
      word: "endpoint",
      meaning: "điểm cuối API",
      notebookId: "nb-it",
      topic: "API",
      due: "2099-05-10T08:00:00.000Z",
    });

    const mock = createMockSupabase({
      notebooks: DEFAULT_NOTEBOOKS,
      reviewCards: [itCard],
    });
    mockGetOptionalUser.mockResolvedValue({
      user: { id: "user-1" },
      supabase: mock.supabase,
    });

    const res = await getReviewCardsAction({
      topic: "API",
      limit: 15,
      studyAll: true,
    });

    expect(res.cards.map((c) => c.id)).toEqual(["card-it-opt-in"]);
    expect(res.cards[0]?.previews?.map((p) => p.rating)).toEqual([1, 2, 3, 4]);
    const hasNeq = mock.recordedQueries.some((q) =>
      q.filters.some((f) => f.op === "or" && f.column === "vocab_entries.notebook_id")
    );
    expect(hasNeq).toBe(false);
  });
});
