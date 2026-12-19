import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
      const idx = trimmed.indexOf("=");
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const hasLiveDb = Boolean(
  supabaseUrl &&
    anonKey &&
    serviceRoleKey &&
    !supabaseUrl.includes("placeholder")
);

async function assertNoHorizontalOverflow(page: Page, routeLabel: string) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  expect(overflow, `Trang ${routeLabel} bị tràn ngang màn hình`).toBe(false);
}

test.describe.serial("Authenticated Golden Paths (Dogfood Bot — 360px & 1280px)", () => {
  let testUserId = "";
  let testEmail = "";
  let testPassword = "";

  const adminClient = hasLiveDb
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

  test.beforeAll(async ({}, testInfo) => {
    test.skip(!hasLiveDb || !adminClient, "Bỏ qua E2E cần live DB khi thiếu env Supabase.");

    const suffix = `${Date.now()}_${testInfo.project.name.replace(/[^a-z0-9]/gi, "")}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    testEmail = `e2e_golden_${suffix}@example.com`;
    testPassword = `ToeicE2E!_${suffix}`;

    const { data, error } = await adminClient!.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { full_name: "E2E Golden Tester" },
    });

    if (error || !data.user) {
      throw new Error(`Không thể tạo user E2E tạm thời: ${error?.message}`);
    }
    testUserId = data.user.id;
  });

  test.afterAll(async () => {
    if (adminClient && testUserId) {
      await adminClient.auth.admin.deleteUser(testUserId);
    }
  });

  async function signInViaUi(page: Page, email = testEmail, password = testPassword) {
    await page.goto("/login");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/", { timeout: 15000 });
  }

  test("1. Đăng nhập, giữ phiên khi reload Dashboard, không lỗi JS và không tràn ngang", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await signInViaUi(page);
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await assertNoHorizontalOverflow(page, "/");
    await expect(page.getByRole("heading", { name: "Hôm nay học gì?" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Hôm nay", exact: true })).toBeVisible();
    await expect(page.getByTestId("daily-primary-action")).toHaveCount(1);
    await expect(page.getByTestId("daily-primary-action")).toHaveAttribute("href", "/learn/word_form");
    const primaryBox = await page.getByTestId("daily-primary-action").boundingBox();
    expect(primaryBox!.height).toBeGreaterThanOrEqual(44);
    const accessibility = await new AxeBuilder({ page }).include("#main-content").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(accessibility.violations).toEqual([]);

    // Kiểm tra bất biến giữ phiên sau F5 / reload (REGRESSION R1.3)
    await page.reload();
    await expect(page).toHaveURL(/\/$/);
    await assertNoHorizontalOverflow(page, "/ (after reload)");
    expect(pageErrors).toEqual([]);
  });

  test("FSRS-only: ôn từ vựng vẫn giữ lửa mà không tăng số câu luyện", async ({ page }) => {
    const word = `synthetic_streak_${testUserId}`;
    const { error: vocabError } = await adminClient!.from("vocab_entries").insert({
      user_id: testUserId,
      word,
      lemma: word,
      meaning: "Synthetic streak fixture",
    });
    expect(vocabError).toBeNull();

    const { data: card, error: cardError } = await adminClient!
      .from("review_cards")
      .select("id, state, stability, difficulty, reps, lapses")
      .eq("user_id", testUserId)
      .single();
    expect(cardError).toBeNull();
    expect(card).not.toBeNull();

    await signInViaUi(page);
    // A newly saved word is not part of the default scheduled queue.
    await expect(page.getByText("1 thẻ mới chưa có lịch")).toBeVisible();
    await page.getByRole("link",{name:"Khởi tạo lịch cho tối đa 10 thẻ mới"}).click();
    await expect(page).toHaveURL(/newOnly=true/);
    await expect(page.getByText("Synthetic streak fixture",{exact:true})).toBeVisible();
    await page.getByPlaceholder("Nhập từ tiếng Anh...").fill(word);
    await page.getByRole("button",{name:/Kiểm tra đáp án/}).click();
    await page.getByRole("button",{name:/\[3\]\s*Tốt/}).click();
    await expect(page.getByText(/Bạn vừa hoàn tất 1 lượt ôn theo lịch FSRS/)).toBeVisible();
    const {data:updated,error:updateError}=await adminClient!.from("review_cards").select("state,reps,learning_steps").eq("id",card!.id).single();
    expect(updateError).toBeNull();
    expect(updated).toMatchObject({state:1,reps:card!.reps+1,learning_steps:1});
    const {count:logs,error:logError}=await adminClient!.from("card_reviews").select("id",{count:"exact",head:true}).eq("card_id",card!.id);
    expect(logError).toBeNull();expect(logs).toBe(1);
    await page.goto("/");
    await page.reload();
    await expect(page.getByTestId("daily-primary-action")).toHaveAttribute("href", "/learn/word_form");
    await expect(page.getByText("1 lượt ôn đã ghi nhận hôm nay")).toBeVisible();
    await expect(page.getByText("Đã giữ lửa", { exact: true })).toBeVisible();
    await expect(page.getByText("Hôm nay bạn đã duy trì nhịp học")).toBeVisible();
    await expect(page.getByText("Đã hoàn thành: 0 câu")).toBeVisible();
    await expect(page.getByRole("img", { name: "Chuỗi học tập: 1 ngày" })).toBeVisible();
    await assertNoHorizontalOverflow(page, "/ (FSRS-only)");

    await page.goto("/stats");
    await expect(page.getByRole("img", { name: "Chuỗi học tập: 1 ngày" })).toBeVisible();
    await assertNoHorizontalOverflow(page, "/stats (FSRS-only)");
    const reviewActivity=page.getByText("Lượt ôn thẻ",{exact:true}).locator("..");
    await expect(reviewActivity).toContainText("1");
    const recentAccuracy=page.getByText("Tỷ lệ đúng",{exact:true}).locator("..");
    await expect(recentAccuracy).toContainText("—");
    await expect(page.getByText("Đến hạn hiện tại",{exact:true}).locator("..")).toContainText("0");
    await expect(page.getByText("7 ngày kế tiếp",{exact:true}).locator("..")).toContainText("1");
  });

  test("2. Đi qua toàn bộ màn hình chính (/learn, /vocab, /exam, /stats, /profile) + kiểm tra chặn Admin 403", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await signInViaUi(page);

    // /learn (SSR summary) -> /learn/tenses (SSG detail)
    await page.goto("/learn");
    await expect(page.locator("h1")).toContainText("Học lý thuyết");
    await assertNoHorizontalOverflow(page, "/learn");

    await page.goto("/learn/tenses");
    await expect(page.locator("h1")).toContainText("Thì động từ");
    await assertNoHorizontalOverflow(page, "/learn/tenses");

    // /vocab (đã tối ưu bundle Phase 2)
    await page.goto("/vocab");
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await assertNoHorizontalOverflow(page, "/vocab");

    // /exam
    await page.goto("/exam");
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await assertNoHorizontalOverflow(page, "/exam");

    // Listening Studio: authenticated route and local self-practice without DB attempts.
    const {count: beforeListening,error: listeningCountError}=await adminClient!.from("attempts").select("id",{count:"exact",head:true}).eq("user_id",testUserId);
    expect(listeningCountError).toBeNull();
    await page.getByRole("link",{name:/Mở khu luyện nghe/}).click();
    await expect(page).toHaveURL(/\/listening$/);
    await expect(page.getByRole("heading",{name:"Luyện nghe tiếng Anh",exact:true})).toBeVisible();
    await page.getByRole("button",{name:"Chép chính tả",exact:true}).click();
    await page.getByLabel("Nội dung bạn nghe được").fill("When will the new chairs arrive?");
    await page.getByRole("button",{name:"Đối chiếu bài gõ"}).click();
    await expect(page.getByText("− office (thiếu)",{exact:true})).toBeVisible();
    await assertNoHorizontalOverflow(page,"/listening");
    const {count: afterListening,error: afterListeningError}=await adminClient!.from("attempts").select("id",{count:"exact",head:true}).eq("user_id",testUserId);
    expect(afterListeningError).toBeNull();
    expect(afterListening).toBe(beforeListening);

    // /stats & /profile
    await page.goto("/stats");
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await assertNoHorizontalOverflow(page, "/stats");

    await page.goto("/profile");
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await assertNoHorizontalOverflow(page, "/profile");

    // Bảo mật RBAC: Học viên thường vào /admin/review và /admin/insights phải bị chặn 403
    await page.goto("/admin/review");
    await expect(page.locator("h1")).toContainText("403");
    await page.goto("/admin/insights");
    await expect(page.locator("h1")).toContainText("403");

    expect(pageErrors).toEqual([]);
  });

  test("Grammar: học từng đoạn, chuyển học phần, giữ tiến độ và không ghi attempts", async ({ page }) => {
    const {count: before, error: beforeError} = await adminClient!.from("attempts").select("id",{count:"exact",head:true}).eq("user_id",testUserId);
    expect(beforeError).toBeNull();
    await signInViaUi(page);
    await page.goto("/learn/tenses?part=1");
    const guided=page.locator("[data-guided-study]");
    const region=guided.getByRole("region",{name:"Nội dung đoạn học"});
    await expect(guided.getByRole("button",{name:"Tiếp tục",exact:true})).toBeInViewport();
    await guided.getByRole("button",{name:"Tiếp tục",exact:true}).click();
    await expect(page).toHaveURL(/step=present_simple-usage-0/);
    await guided.getByText("Mục lục và tùy chọn",{exact:true}).click();
    const picker=guided.getByLabel("Đến đoạn",{exact:true});
    await picker.selectOption("exercise-tenses-ex-1");
    await expect(region.getByText(/regional sales director .* our branch every Monday/)).toBeVisible();
    await region.getByRole("button",{name:"B visits",exact:true}).click();
    await region.getByRole("button",{name:"Kiểm tra đáp án",exact:true}).click();
    await expect(region.getByText("Chính xác",{exact:false})).toBeVisible();
    await guided.getByRole("button",{name:"Tiếp tục",exact:true}).click();
    await expect(region.getByRole("heading",{name:/Câu 2\//})).toBeVisible();
    await guided.getByRole("button",{name:"Quay lại",exact:true}).click();
    await expect(region.getByText("Giải thích từng bước",{exact:true})).toBeVisible();
    await page.reload();
    await expect(region.getByText("Chính xác",{exact:false})).toBeVisible();
    await guided.getByText("Mục lục và tùy chọn",{exact:true}).click();
    await guided.getByLabel("Chọn học phần",{exact:true}).selectOption("1");
    await expect(page).toHaveURL(/part=2/);
    await page.goBack();
    await expect(page).toHaveURL(/part=1/);
    await expect(region.getByText("Chính xác",{exact:false})).toBeVisible();
    await guided.getByRole("button",{name:"Tra cứu toàn bài",exact:true}).click();
    await expect(page.getByRole("button",{name:"Trở lại học từng đoạn"})).toBeVisible();
    await page.getByRole("button",{name:"Trở lại học từng đoạn"}).click();
    await expect(region.getByText("Chính xác",{exact:false})).toBeVisible();
    const {count: after, error: afterError} = await adminClient!.from("attempts").select("id",{count:"exact",head:true}).eq("user_id",testUserId);
    expect(afterError).toBeNull();expect(after).toBe(before);
    await assertNoHorizontalOverflow(page,"/learn/tenses guided");
  });

  test("Visual Learning Journey: protected scene and grammar practice without DB writes",async({page})=>{
    const counts=async()=>{
      const result=await Promise.all(["attempts","card_reviews","vocab_entries"].map(table=>adminClient!.from(table).select("id",{count:"exact",head:true}).eq("user_id",testUserId)));
      for(const x of result)expect(x.error).toBeNull();
      return result.map(x=>x.count);
    };
    const before=await counts();
    await signInViaUi(page);
    await page.goto("/vocab");
    await page.getByRole("link",{name:/Học bằng hình/}).click();
    await expect(page).toHaveURL(/\/vocab\/visual$/);
    await page.getByRole("link",{name:/Thử hành trình học bằng hình/}).click();
    await expect(page).toHaveURL(/\/vocab\/visual\/journey$/);
    await expect(page.getByRole("heading",{name:"Một hành trình, ba nhiệm vụ"})).toBeVisible();
    await page.getByLabel("Chọn hành trình").selectOption("station");
    const points=page.getByRole("group",{name:"Danh sách điểm khám phá"}).getByRole("button");
    for(let i=0;i<4;i++)await points.nth(i).click();
    await page.getByRole("button",{name:/Sang ghép câu/}).click();
    const bank=page.getByRole("group",{name:"Các cụm từ"});
    for(const s of ["The express train to Chicago","departs","at 8:30 AM","tomorrow."])await bank.getByRole("button",{name:s,exact:true}).click();
    await page.getByRole("button",{name:"Kiểm tra câu"}).click();
    await expect(page.getByRole("status").getByText("Đúng trật tự!")).toBeVisible();
    await page.getByRole("button",{name:"Thử dạng còn lại"}).click();
    for(const s of ["The express train to Chicago","does","not","depart","at 8:30 AM","tomorrow."])await bank.getByRole("button",{name:s,exact:true}).click();
    await page.getByRole("button",{name:"Kiểm tra câu"}).click();
    await page.getByRole("button",{name:/Sang nhớ từ/}).click();
    for(let i=0;i<4;i++){await page.getByRole("button",{name:"Xem đáp án",exact:true}).click();await page.getByRole("button",{name:i===3?"Hoàn thành":"Từ tiếp theo",exact:true}).click();}
    await expect(page.getByRole("heading",{name:"Hoàn thành hành trình"})).toBeVisible();
    await assertNoHorizontalOverflow(page,"/vocab/visual/journey");
    expect(await counts()).toEqual(before);
    await page.reload();
    await expect(page.getByRole("button",{name:/Sang ghép câu/})).toBeDisabled();
  });

  test("Vocabulary: chủ điểm cùng tên không trộn giữa hai sổ", async ({ page }) => {
    const { data: books, error: bookError } = await adminClient!.from("notebooks").insert([
      { user_id: testUserId, name: "600 từ vựng thiết yếu cho TOEIC", color: "#2563EB", icon: "book" },
      { user_id: testUserId, name: "Synthetic second notebook", color: "#2563EB", icon: "book" },
    ]).select("id,name");
    expect(bookError).toBeNull();
    const first = books!.find(b => b.name === "600 từ vựng thiết yếu cho TOEIC")!;
    const second = books!.find(b => b.name === "Synthetic second notebook")!;
    const { error } = await adminClient!.from("vocab_entries").insert([
      { user_id: testUserId, notebook_id: first.id, word: "scopealpha", lemma: "scopealpha", meaning: "Synthetic alpha", metadata: { topic: "Contracts" } },
      { user_id: testUserId, notebook_id: second.id, word: "scopebeta", lemma: "scopebeta", meaning: "Synthetic beta", metadata: { topic: "Contracts" } },
    ]);
    expect(error).toBeNull();
    await signInViaUi(page);
    await page.goto("/vocab");
    await expect(page.getByRole("heading", { name: "Sổ từ vựng" })).toBeVisible();
    await page.getByRole("group",{name:"Khu học từ vựng"}).getByRole("button",{name:"Sổ của tôi",exact:true}).click();
    const book = page.getByRole("heading", { name: "600 từ vựng thiết yếu cho TOEIC", exact: true }).locator("xpath=ancestor::div[.//button][1]");
    await book.getByRole("button", { name: "Mở xem các chủ điểm" }).click();
    const topic = page.getByRole("heading", { name: /Hợp đồng/ }).locator("xpath=ancestor::div[.//button][1]");
    await topic.getByRole("button", { name: "Mở sổ xem từ" }).click();
    await expect(page.getByRole("button", { name: "scopealpha", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "scopebeta", exact: true })).toHaveCount(0);
    const review = page.getByRole("link", { name: "Ôn chủ điểm này" });
    const url = new URL((await review.getAttribute("href"))!, "http://localhost");
    expect(url.searchParams.get("notebookId")).toBe(first.id);
    expect(url.searchParams.get("topic")).toBe("Contracts");
    await assertNoHorizontalOverflow(page, "/vocab topic scope");
    await page.getByRole("group",{name:"Khu học từ vựng"}).getByRole("button",{name:"Khám phá",exact:true}).click();
    const imported = page.getByRole("heading", { name: "600 từ vựng thiết yếu cho TOEIC", exact: true }).locator("xpath=ancestor::div[.//button][1]");
    await imported.getByRole("button", { name: "Xem danh sách từ trong Sổ từ cá nhân" }).click();
    await expect(page.getByRole("button", { name: "scopealpha", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "scopebeta", exact: true })).toHaveCount(0);
  });

  test("Review: loại trừ IT vẫn giữ từ không có sổ, chấm flashcard và đồng bộ lựa chọn", async ({ page, isMobile }) => {
    const {data: itBook, error: bookError} = await adminClient!.from("notebooks").insert({
      user_id:testUserId, name:"Từ vựng Tiếng Anh IT & Công Nghệ", color:"#2563EB", icon:"code",
    }).select("id").single();
    expect(bookError).toBeNull();
    const {data: words, error: wordError} = await adminClient!.from("vocab_entries").insert([
      { user_id:testUserId, notebook_id:null, word:"scopedpersonal", lemma:"scopedpersonal", meaning:"Synthetic personal meaning", metadata:{topic:"ScopeOptIn"} },
      { user_id:testUserId, notebook_id:itBook!.id, word:"scopedit", lemma:"scopedit", meaning:"Synthetic IT meaning", metadata:{topic:"ScopeOptIn"} },
    ]).select("id,word");
    expect(wordError).toBeNull();
    await signInViaUi(page);
    await page.goto("/review?topic=ScopeOptIn&studyAll=true&limit=15&excludeDeck=it-vocab");
    await expect(page.locator("header").getByText("0/1",{exact:true})).toBeVisible();
    if(isMobile) await page.getByLabel("Chế độ",{exact:true}).selectOption("flashcard");
    else await page.getByRole("button",{name:"Flashcard",exact:true}).click();
    await expect(page.getByRole("heading",{name:"scopedpersonal",exact:true})).toBeVisible();
    await assertNoHorizontalOverflow(page,"/review flashcard");
    await page.getByRole("button",{name:/Lật thẻ xem nghĩa/}).click();
    await expect(page.getByText("Synthetic personal meaning",{exact:true}).first()).toBeVisible();
    await page.getByRole("button",{name:/4.*Dễ/i}).click();
    await expect(page.getByRole("heading",{name:/Hoàn thành phiên khởi tạo lịch/})).toBeVisible();
    const personalId = words!.find(w=>w.word==="scopedpersonal")!.id;
    const {data: card, error: cardError} = await adminClient!.from("review_cards").select("reps").eq("vocab_entry_id",personalId).single();
    expect(cardError).toBeNull();
    expect(card!.reps).toBeGreaterThan(0);
    await page.goto("/vocab");
    await page.getByRole("group",{name:"Khu học từ vựng"}).getByRole("button",{name:"Sổ của tôi",exact:true}).click();
    const toggle = page.getByRole("switch",{name:"Gộp sổ IT vào lịch ôn chung"});
    await expect(toggle).toHaveAttribute("aria-checked","false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked","true");
    await page.goto("/");
    await expect(page.getByText("Lịch ôn FSRS · gồm sổ IT")).toBeVisible();
    await page.goto("/review?topic=ScopeOptIn&studyAll=true&limit=15");
    await expect(page.locator("header").getByText("0/2",{exact:true})).toBeVisible();
    await assertNoHorizontalOverflow(page,"/review include IT");
  });

  test("3. Luồng làm bài Part 5: Khởi tạo phiên, bảo vệ đáp án trước khi nộp và nhận giải thích thích ứng", async ({
    page,
  }) => {
    await signInViaUi(page);

    await page.goto("/practice/new");
    const startBtn = page.getByRole("button", { name: /Bắt đầu luyện/ });
    await expect(startBtn).toBeEnabled({ timeout: 15000 });
    await startBtn.click();

    await page.waitForURL(/\/practice\/[0-9a-f-]+$/i, { timeout: 15000 });
    await assertNoHorizontalOverflow(page, "/practice/[id]");

    // Bất biến R2.1: HTML trước khi nộp không chứa chuỗi correct_index
    const htmlBeforeSubmit = await page.content();
    expect(htmlBeforeSubmit).not.toContain("correct_index");

    await page.getByText("Gợi ý cách suy luận",{exact:true}).click();
    await expect(page.getByText("Gợi ý chung theo chủ điểm, không đọc đáp án và không chọn thay bạn.")).toBeVisible();
    await expect(page.getByText("Tự giải thích cùng gia sư",{exact:true})).toHaveCount(0);

    // Chọn phương án đầu tiên và bấm Nộp đáp án
    const firstOption = page.getByRole("radio").first();
    await expect(firstOption).toBeVisible();
    await firstOption.click();

    const submitAnswerBtn = page.getByRole("button", { name: "Nộp đáp án" });
    await expect(submitAnswerBtn).toBeEnabled();
    await submitAnswerBtn.click();

    // Phản hồi ĐÚNG hoặc SAI phải xuất hiện từ server RPC
    await expect(page.locator("text=/^(ĐÚNG|SAI)$/").first()).toBeVisible({
      timeout: 15000,
    });
    await page.getByText("Tự giải thích cùng gia sư",{exact:true}).click();
    await page.getByLabel("Lập luận của bạn (tùy chọn)").fill("E2E local reflection");
    await page.getByRole("button",{name:"Đối chiếu với lời giải đã lưu"}).click();
    await expect(page.getByText("Nguồn: lời giải đi kèm câu hỏi sau khi chấm",{exact:true})).toBeVisible();
    await assertNoHorizontalOverflow(page, "/practice/[id] (after submit)");
  });

  test("Reading workspace: Part 6 và 7 điều hướng, chấm và giữ đáp án an toàn", async ({ page, isMobile }) => {
    await signInViaUi(page);
    for (const part of [6,7]) {
      const {data: passages,error} = await adminClient!.from("passages").select("id").eq("part",part).eq("status","published").limit(1);
      expect(error).toBeNull();
      expect(passages!.length).toBeGreaterThan(0);
      const id=passages![0].id;
      const {data: questions,error: qError}=await adminClient!.from("questions").select("id").eq("passage_id",id).eq("status","published").order("order_in_passage");
      expect(qError).toBeNull();
      expect(questions!.length).toBeGreaterThan(0);
      await page.goto("/reading/"+id);
      expect(await page.content()).not.toContain("correct_index");
      if(part===6) await page.getByRole("button",{name:/Chỗ trống .*câu 1,/}).first().click();
      else if(isMobile) await page.getByRole("button",{name:/Câu hỏi \(0\//}).click();
      const panel=page.getByRole("region",{name:"Câu hỏi bài đọc"});
      await expect(panel).toBeVisible();
      const choices=panel.getByRole("group",{name:"Chọn đáp án"});
      for(let i=0;i<questions!.length;i++){
        await panel.getByRole("navigation",{name:"Chọn câu hỏi"}).getByRole("button").nth(i).click();
        await choices.getByRole("button").first().click();
      }
      await assertNoHorizontalOverflow(page,"/reading part "+part);
      await panel.getByRole("button",{name:"Nộp bài & Chấm điểm"}).click();
      await expect(page.getByRole("region",{name:"Kết quả bài đọc"})).toBeVisible();
      await expect(choices.getByRole("button").first()).toBeDisabled();
      await assertNoHorizontalOverflow(page,"/reading graded "+part);
      if(isMobile) await page.getByRole("button",{name:"Văn bản",exact:true}).click();
      await expect(page.getByRole("region",{name:"Văn bản bài đọc"})).toBeVisible();
    }
  });

  test("Reading exam: đánh dấu, nộp bài và ẩn đáp án câu bỏ trống", async ({ page,isMobile }) => {
    test.skip(!["127.0.0.1","localhost"].includes(new URL(supabaseUrl).hostname), "Synthetic exam fixture requires local DB");
    const slug="wp06-synthetic-"+testUserId;
    const makeQuestion=(number:number)=>({id:"synthetic-"+number,stem:"Synthetic question "+number,options:["Alpha","Beta","Gamma","Delta"]});
    const part5=Array.from({length:30},(_,i)=>makeQuestion(i+101));
    const part6=[{id:"synthetic-p6",title:"Synthetic memo",docType:"memo",passage:"Please review the updated schedule.",questions:Array.from({length:16},(_,i)=>makeQuestion(i+131))}];
    const part7=[{id:"synthetic-p7",title:"Synthetic notice",docType:"notice",passage:"The office opens at nine.\n\nThe meeting begins at ten.",questions:Array.from({length:54},(_,i)=>makeQuestion(i+147))}];
    const {data: exam,error}=await adminClient!.from("exam_sets").insert({slug,title:"Synthetic WP06 Reading",exam_type:"reading_only",duration_minutes:75,total_questions:100,parts_summary:{part5:30,part6:16,part7:54,totalReading:100},content:{reading:{part5,part6,part7}},status:"published"}).select("id").single();
    expect(error).toBeNull();
    try{
      const keys=[...part5.map(q=>({...q,part:5})),...part6[0].questions.map(q=>({...q,part:6})),...part7[0].questions.map(q=>({...q,part:7}))].map(q=>({exam_set_id:exam!.id,question_id:q.id,part:q.part,correct_answer:"B",correct_index:1,explanation:"Synthetic private explanation "+q.id}));
      const {error:keyError}=await adminClient!.from("exam_set_answers").insert(keys);
      expect(keyError).toBeNull();
      await signInViaUi(page);
      await page.goto("/exam/"+slug);
      expect(await page.content()).not.toContain("Synthetic private explanation");
      await expect(page.getByRole("button",{name:"Nộp bài",exact:true})).toBeVisible();
      if(isMobile){
        const paletteToggle=page.getByRole("button",{name:/Bảng câu hỏi ·/});
        await expect(paletteToggle).toBeVisible();
        await paletteToggle.click();
        await expect(paletteToggle).toHaveAttribute("aria-expanded","true");
      }
      await page.getByRole("button",{name:"Part 7 (54)",exact:true}).click();
      await page.getByRole("button",{name:"Câu 147, chưa làm",exact:true}).click();
      await expect(page.getByRole("region",{name:"Văn bản bài thi"})).toBeVisible();
      await page.getByRole("button",{name:/Đánh dấu \(F\)/}).click();
      await expect(page.getByRole("button",{name:"Đã đánh dấu",exact:true})).toHaveAttribute("aria-pressed","true");
      await page.getByRole("button",{name:"B Beta",exact:true}).click();
      await assertNoHorizontalOverflow(page,"/exam reading");
      await page.getByRole("button",{name:"Nộp bài",exact:true}).click();
      await page.getByRole("button",{name:"Xác nhận nộp bài",exact:true}).click();
      await expect(page.getByRole("heading",{name:"Bảng Điểm TOEIC Reading"})).toBeVisible();
      await expect(page.getByRole("button",{name:"Chưa trả lời (99)",exact:true})).toBeVisible();
      await expect(page.getByRole("button",{name:"Câu sai (0)",exact:true})).toBeVisible();
      await page.getByRole("button",{name:"Chưa trả lời (99)",exact:true}).click();
      await expect(page.getByText(/Đáp án và giải thích chi tiết được ẩn/).first()).toBeVisible();
      expect(await page.content()).not.toContain("Synthetic private explanation synthetic-101");
      const {data: attempts,error: attemptError}=await adminClient!.from("exam_attempts").select("user_answers").eq("user_id",testUserId).eq("exam_set_id",exam!.id);
      expect(attemptError).toBeNull();
      expect(attempts).toHaveLength(1);
      expect(attempts![0].user_answers).toEqual({"synthetic-147":1});
      await page.goto("/stats");
      await expect(page.getByRole("heading",{name:"Thi thử TOEIC",exact:true})).toBeVisible();
      await expect(page.getByText("Reading gần nhất",{exact:true}).locator("..")).toContainText("/495");
      await expect(page.getByText("Listening gần nhất",{exact:true}).locator("..")).toContainText("—");
      await expect(page.getByText("1/54 đúng",{exact:true})).toBeVisible();
      await assertNoHorizontalOverflow(page,"/stats exam parts");
    } finally { await adminClient!.from("exam_sets").delete().eq("id",exam!.id); }
  });

  test("Adaptive: cửa sổ ARM theo chủ điểm và không đổi ngầm phạm vi luyện", async ({page}) => {
    test.skip(!["127.0.0.1","localhost"].includes(new URL(supabaseUrl).hostname), "Synthetic history requires local DB");
    const email="adaptive-"+testUserId+"@example.com";
    const password="SyntheticAdaptive123!";
    const {data: created,error: authError}=await adminClient!.auth.admin.createUser({email,password,email_confirm:true});
    expect(authError).toBeNull();
    const userId=created.user!.id;
    try {
      const {data: tags,error: tagError}=await adminClient!.from("grammar_tags").select("id,tag_code").in("tag_code",["word_form","tenses"]);
      expect(tagError).toBeNull();
      const wordTag=tags!.find(t=>t.tag_code==="word_form")!.id;
      const tenseTag=tags!.find(t=>t.tag_code==="tenses")!.id;
      const {data: words,error: wordError}=await adminClient!.from("questions").select("id").eq("tag_id",wordTag).eq("part",5).eq("status","published").is("passage_id",null);
      const {data: tense,error: tenseError}=await adminClient!.from("questions").select("id").eq("tag_id",tenseTag).eq("part",5).eq("status","published").is("passage_id",null).limit(1).single();
      expect(wordError).toBeNull();
      expect(tenseError).toBeNull();
      expect(words!.length).toBeGreaterThan(0);
      const row=(tag:number,questionId:string,correct:boolean,date:string)=>({user_id:userId,session_id:null,tag_id:tag,question_id:questionId,selected_index:0,is_correct:correct,answered_at:date});
      const older=new Date(Date.now()-10*86400000).toISOString();
      const recent=new Date(Date.now()-86400000).toISOString();
      const history=[...Array.from({length:6},()=>row(wordTag,words![0].id,false,older)),...Array.from({length:1005},()=>row(tenseTag,tense!.id,true,recent))];
      for(let i=0;i<history.length;i+=500){
        const {error}=await adminClient!.from("attempts").insert(history.slice(i,i+500));
        expect(error).toBeNull();
      }
      await page.goto("/login");
      await page.locator('input[type="email"]').fill(email);
      await page.locator('input[name="password"]').fill(password);
      await page.getByRole("button",{name:"Đăng nhập",exact:true}).click();
      await page.waitForURL(url=>url.pathname==="/");
      await expect(page.getByTestId("daily-primary-action")).toHaveAttribute("href",/\/practice\/new\?topic=word_form&count=(5|10)/);
      await expect(page.getByText(/0\/6 lượt gần nhất đúng; 6 lượt sai/)).toBeVisible();
      await expect(page.getByText("Đã hoàn thành: 1011 câu")).toBeVisible();
      await assertNoHorizontalOverflow(page,"/ adaptive");
      await page.goto("/stats");
      await expect(page.getByText("Lượt trả lời",{exact:true}).locator("..")).toContainText("1.011");
      await page.getByText("Xem kết quả tích lũy",{exact:true}).click();
      await expect(page.getByText("Lượt luyện có chủ điểm",{exact:true}).locator("..")).toContainText("1.011");
      await page.getByText("Xem bản đồ 16 chủ điểm",{exact:true}).click();
      await expect(page.getByRole("group",{name:"Chọn chủ điểm phân tích"}).getByRole("button")).toHaveCount(16);
      const detail=page.getByRole("region",{name:"Chi tiết chủ điểm"});
      await expect(detail.getByText("0/6 đúng",{exact:true})).toHaveCount(2);
      await page.getByRole("group",{name:"Chọn chủ điểm phân tích"}).getByRole("button",{name:/Thì động từ/}).click();
      await expect(detail.getByText("20/20 đúng",{exact:true})).toBeVisible();
      await expect(detail.getByText("1.005/1.005 đúng",{exact:true})).toBeVisible();
      await page.getByText("Bảng số liệu từng ngày",{exact:true}).click();
      await expect(page.getByRole("table",{name:"Hoạt động 14 ngày"}).getByRole("cell",{name:"1.005",exact:true})).toHaveCount(2);
      await assertNoHorizontalOverflow(page,"/stats large history");
      const a11y = await new AxeBuilder({page}).include("#main-content").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
      expect(a11y.violations).toEqual([]);
      const {error: solvedError}=await adminClient!.from("attempts").insert(words!.map(w=>row(wordTag,w.id,true,recent)));
      expect(solvedError).toBeNull();
      await page.goto("/practice/new?topic=word_form&count=10");
      await expect(page.getByRole("button",{name:"Không còn câu hỏi khả dụng"})).toBeDisabled();
      await expect(page.getByRole("alert").filter({hasText:"Không còn câu khả dụng"})).toBeVisible();
      await page.getByRole("button",{name:/Tất cả chủ điểm/}).click();
      await expect(page.getByRole("button",{name:/Bắt đầu luyện/})).toBeEnabled();
      await page.goto("/practice/new?topic=not-a-real-topic");
      await expect(page.getByRole("button",{name:"Hãy chọn chủ điểm"})).toBeDisabled();
      await expect(page.getByRole("alert").filter({hasText:"không tồn tại"})).toBeVisible();
    } finally { await adminClient!.auth.admin.deleteUser(userId); }
  });

  test("Listening exam: lưu đúng một lần nộp và ẩn lời giải câu bỏ trống", async ({page})=>{
    test.skip(!["127.0.0.1","localhost"].includes(new URL(supabaseUrl).hostname),"Synthetic exam requires local DB");
    const email="listening-"+testUserId+"@example.com",password="SyntheticListening123!";
    const {data:created,error:authError}=await adminClient!.auth.admin.createUser({email,password,email_confirm:true});
    expect(authError).toBeNull();
    const userId=created.user!.id;
    let examId:string|undefined;
    try{
      const slug="p6-listening-"+testUserId;
      const part2=[{id:"p6-l1",stem:"When is the meeting?",options:["Yesterday","At noon","In the office"]},{id:"p6-l2",stem:"Where is the meeting?",options:["At noon","In the office","Yesterday"]}];
      const {data:exam,error}=await adminClient!.from("exam_sets").insert({slug,title:"Synthetic P6 Listening",exam_type:"listening_only",duration_minutes:45,total_questions:2,parts_summary:{part2:2,totalListening:2},content:{listening:{part2}},status:"published"}).select("id").single();
      expect(error).toBeNull();examId=exam!.id;
      const {error:keyError}=await adminClient!.from("exam_set_answers").insert(part2.map(q=>({exam_set_id:examId,question_id:q.id,part:2,correct_answer:"B",correct_index:1,explanation:"Private P6 explanation "+q.id})));
      expect(keyError).toBeNull();
      await signInViaUi(page,email,password);
      await page.goto("/exam/"+slug+"/listening");
      expect(await page.content()).not.toContain("Private P6 explanation");
      await page.getByRole("button",{name:"B Phương án B",exact:true}).click();
      await assertNoHorizontalOverflow(page,"/exam listening");
      await page.getByRole("button",{name:"Nộp bài",exact:true}).click();
      const dialog=page.getByRole("dialog",{name:"Xác nhận nộp bài thi?"});
      await dialog.getByRole("button",{name:"Xác nhận nộp bài",exact:true}).evaluate(el=>{(el as HTMLButtonElement).click();(el as HTMLButtonElement).click();});
      await expect(page.getByRole("heading",{name:"Bảng Điểm TOEIC Listening"})).toBeVisible();
      await expect(page.getByText(/Đáp án và giải thích chi tiết được ẩn/).first()).toBeVisible();
      expect(await page.content()).not.toContain("Private P6 explanation p6-l2");
      const {data:attempts,error:attemptError}=await adminClient!.from("exam_attempts").select("user_answers,correct_count_listening").eq("user_id",userId).eq("exam_set_id",examId);
      expect(attemptError).toBeNull();expect(attempts).toHaveLength(1);expect(attempts![0]).toMatchObject({user_answers:{"p6-l1":1},correct_count_listening:1});
      await assertNoHorizontalOverflow(page,"/exam listening result");
    }finally{
      if(examId)await adminClient!.from("exam_sets").delete().eq("id",examId);
      await adminClient!.auth.admin.deleteUser(userId);
    }
  });

  test("4. Kênh Góp ý nhanh (FeedbackModal): Mở modal, gửi góp ý thật vào DB và nhận thông báo thành công", async ({
    page,
    isMobile,
  }) => {
    // This independent test uses its own account: the shared golden-path account
    // has a real ten-login/15-minute limit. Do not bypass production throttling.
    const email = `feedback-${testUserId}@example.com`;
    const password = "SyntheticFeedback123!";
    const { data, error } = await adminClient!.auth.admin.createUser({ email, password, email_confirm: true });
    expect(error).toBeNull();
    expect(data.user).not.toBeNull();
    try {
      await signInViaUi(page, email, password);

      if (isMobile) {
        await page.getByRole("button", { name: "Mở hộp góp ý" }).click();
      } else {
        await page.getByRole("button", { name: /Góp ý & Báo lỗi/ }).click();
      }

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      await dialog
        .locator("#feedback-message")
        .fill("E2E test kiểm tra kênh góp ý tự động hoạt động ổn định.");
      await dialog.getByRole("button", { name: "Gửi góp ý" }).click();

      await expect(
        dialog.locator("text=Cảm ơn bạn! Góp ý đã được ghi nhận.")
      ).toBeVisible({ timeout: 15000 });
    } finally {
      await adminClient!.auth.admin.deleteUser(data.user!.id);
    }
  });
});
