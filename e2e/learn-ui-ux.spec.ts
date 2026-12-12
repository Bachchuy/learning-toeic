import { test, expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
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
    return (
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth
    );
  });
  expect(overflow, `Trang ${routeLabel} bị tràn ngang màn hình`).toBe(false);
}

test.describe.serial("Learn UI/UX Optimization E2E (360px & 1280px)", () => {
  let testUserId = "";
  let testEmail = "";
  let testPassword = "";

  const adminClient = hasLiveDb
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

  test.beforeAll(async ({}, testInfo) => {
    test.skip(
      !hasLiveDb || !adminClient,
      "Bỏ qua E2E cần live DB khi thiếu env Supabase."
    );

    const suffix = `${Date.now()}_${testInfo.project.name.replace(/[^a-z0-9]/gi, "")}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    testEmail = `e2e_learn_ux_${suffix}@example.com`;
    testPassword = `ToeicE2E!_${suffix}`;

    const { data, error } = await adminClient!.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { full_name: "E2E Learn UX Tester" },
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

  async function signInViaUi(page: Page) {
    await page.goto("/login");
    await page.locator('input[type="email"]').fill(testEmail);
    await page.locator('input[name="password"]').fill(testPassword);
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/", { timeout: 15000 });
  }

  test("1. /learn: Lộ trình & tìm kiếm 16 chủ điểm gọn, không tràn ngang", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await signInViaUi(page);
    await page.goto("/learn");

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Học lý thuyết theo lộ trình");
    await expect(page.locator("#next-roadmap-step-heading")).toBeVisible();
    await assertNoHorizontalOverflow(page, "/learn (roadmap)");

    // Chuyển sang tab 16 chủ điểm và kiểm tra tìm kiếm
    await page.getByRole("tab", { name: /16 chủ điểm/ }).click();
    const searchInput = page.locator("#learn-search-input");
    await expect(searchInput).toBeVisible();
    await searchInput.fill("tenses");
    await expect(
      page.getByRole("heading", { name: "Thì động từ (Tenses)" })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page, "/learn (all lessons)");

    expect(pageErrors).toEqual([]);
  });

  test("2. Guided grammar: recall, matrix, saved answers and full reference", async ({page})=>{
    const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
    await signInViaUi(page);
    await page.goto("/learn/tenses?part=1&step=present_simple-form");
    const guided=page.locator("[data-guided-study]");
    const region=guided.getByRole("region",{name:"Nội dung đoạn học"});
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(region.locator("[data-present-form]")).toBeVisible();
    await guided.getByText("Mục lục và tùy chọn",{exact:true}).click();
    await guided.getByText("Ma trận 12 thì",{exact:true}).click();
    await expect(guided.getByText("Tương lai hoàn thành tiếp diễn",{exact:true}).first()).toBeVisible();
    await guided.getByRole("button",{name:"Ẩn bản dịch",exact:true}).click();
    await guided.getByText("Mục lục và tùy chọn",{exact:true}).click();
    await region.getByRole("button",{name:/Chạm để xem nghĩa tiếng Việt/}).first().click();
    await assertNoHorizontalOverflow(page,"/learn/tenses recall");
    await page.goto("/learn/tenses?part=1&step=exercise-tenses-ex-1");
    await expect(region.getByText(/regional sales director .* our branch every Monday/)).toBeVisible();
    await region.getByRole("button",{name:"B visits",exact:true}).click();
    await region.getByRole("button",{name:"Kiểm tra đáp án",exact:true}).click();
    await expect(region.getByText("Giải thích từng bước",{exact:true})).toBeVisible();
    await page.reload();
    await expect(region.getByText("Chính xác",{exact:true})).toBeVisible();
    await page.goto("/learn/tenses?part=1&step=present_simple-form");
    await expect(region.getByRole("button",{name:/Chạm để xem nghĩa tiếng Việt/}).first()).toBeVisible();
    await guided.getByRole("button",{name:"Tra cứu toàn bài",exact:true}).click();
    await expect(page.getByRole("button",{name:"Trở lại học từng đoạn"})).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
    await assertNoHorizontalOverflow(page,"/learn/tenses reference");
    await page.getByRole("button",{name:"Trở lại học từng đoạn"}).click();
    await expect(region.locator("[data-present-form]")).toBeVisible();
    await page.goto("/learn/word_form?part=5&step=exercise-wf-ex-x1");
    const fill=region.locator("form");
    await expect(region.getByText("(AGREE)",{exact:true})).toBeVisible();
    await fill.getByRole("textbox").fill("agreement");
    await fill.getByRole("button",{name:"Kiểm tra đáp án"}).click();
    await expect(region.getByText("Chính xác",{exact:true})).toBeVisible();
    await page.reload();
    await expect(region.getByText("Chính xác",{exact:true})).toBeVisible();
    await assertNoHorizontalOverflow(page,"/learn/word_form fill");
    await page.goto("/learn/word_form?part=2&step=rule-0");
    await expect(guided).toHaveAttribute("data-guided-part","2");
    await expect(region.locator("mark[data-grammar-role]").first()).toBeVisible();
    await assertNoHorizontalOverflow(page,"/learn/word_form part 2");
    expect(errors).toEqual([]);
  });
});
