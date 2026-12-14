import {test,expect} from "@playwright/test";
import {createClient} from "@supabase/supabase-js";
import {randomUUID} from "node:crypto";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL??"",key=process.env.SUPABASE_SERVICE_ROLE_KEY??"";
const local=/^http:\/\/(127\.0\.0\.1|localhost):(?:54321|56421)$/.test(url)&&!!key;
test("Learn progress: authenticated backup, cross-device restore, stale revision and account isolation",async({page,browser,baseURL})=>{
 test.skip(!local,"Local synthetic accounts only");test.setTimeout(90000);
 const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const ids:string[]=[],password="LearnSync!Synthetic123";
 async function create(){
  const email="learn-sync-"+randomUUID()+"@example.com";
  const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true});
  expect(error).toBeNull();ids.push(data.user!.id);return {id:data.user!.id,email};
 }
 async function signIn(p:typeof page,email:string){
  await p.goto("/login");await p.locator('input[type="email"]').fill(email);await p.locator('input[name="password"]').fill(password);await p.getByRole("button",{name:"Đăng nhập",exact:true}).click();await p.waitForURL(u=>u.pathname==="/");
 }
 const other=await browser.newContext({baseURL,viewport:page.viewportSize()??undefined});
 try{
  const a=await create(),b=await create();
  const device=await other.newPage();
  await signIn(page,a.email);await signIn(device,a.email);
  await page.goto("/learn/word_form?part=1&step=exercise-wf-position-noun-1");
  const region=page.getByRole("region",{name:"Nội dung đoạn học"});
  await region.getByRole("button",{name:/adjustment/}).click();
  await region.getByRole("button",{name:"Kiểm tra đáp án"}).click();
  await expect(region.getByText("Chính xác",{exact:true})).toBeVisible();
  await page.goto("/learn");await device.goto("/learn");
  const sync=page.locator("[data-progress-sync]"),remote=device.locator("[data-progress-sync]");
  await sync.locator("summary").click();await remote.locator("summary").click();
  // A blank device can restore, never replace the remote copy with an empty store.
  await remote.getByRole("button",{name:"Kiểm tra bản lưu"}).click();
  await expect(remote.getByText("Chưa có tiến độ trên thiết bị để tải lên.")).toBeVisible();
  await expect(remote.getByRole("button",{name:"Lưu bản trên thiết bị lên máy chủ"})).toHaveCount(0);
  await device.evaluate(id=>localStorage.setItem("toeic_learn_progress_v1:user:"+id,JSON.stringify({
    word_form:{solved:{"wf-position-noun-1":{isCorrect:false,selectedIndex:0}},recallMode:false}
  })),a.id);
  await sync.getByRole("button",{name:"Kiểm tra bản lưu"}).click();
  await remote.getByRole("button",{name:"Kiểm tra bản lưu"}).click();
  await expect(remote.getByRole("button",{name:"Lưu bản trên thiết bị lên máy chủ"})).toBeVisible();
  await expect(remote.getByRole("status")).toContainText("Chưa có bản lưu");
  await sync.getByRole("button",{name:"Lưu bản trên thiết bị lên máy chủ"}).click();
  await sync.getByRole("button",{name:"Xác nhận lưu"}).click();
  await expect(sync.getByRole("status")).toContainText("Đã lưu");
  await remote.getByRole("button",{name:"Lưu bản trên thiết bị lên máy chủ"}).click();
  await remote.getByRole("button",{name:"Xác nhận lưu"}).click();
  await expect(remote.getByRole("status")).toContainText("đã thay đổi");
  await remote.getByRole("button",{name:"Kiểm tra bản lưu"}).click();
  await remote.getByRole("button",{name:"Khôi phục bản máy chủ về thiết bị"}).click();
  await remote.getByRole("button",{name:"Xác nhận khôi phục"}).click();
  await expect(remote.getByRole("status")).toContainText("Đã khôi phục");
  await device.goto("/learn/word_form?part=1&step=exercise-wf-position-noun-1");
  await expect(device.getByRole("region",{name:"Nội dung đoạn học"}).getByText("Chính xác",{exact:true})).toBeVisible();
  const storeKey="toeic_learn_progress_v1:user:"+a.id;
  expect(await device.evaluate(k=>JSON.parse(localStorage.getItem(k)||"{}").word_form.solved["wf-position-noun-1"].isCorrect,storeKey)).toBe(true);
  await device.goto("/profile");await device.getByRole("button",{name:"Đăng xuất",exact:true}).click();await device.waitForURL(u=>u.pathname==="/login");
  await signIn(device,b.email);await device.goto("/learn");
  const forbidden=await device.request.post("/api/learn-progress",{data:{action:"read",userId:a.id}});
  expect((await forbidden.json()).ok).toBe(false);
  const own=await device.request.post("/api/learn-progress",{data:{action:"read",userId:b.id}});
  expect(await own.json()).toEqual({ok:true,cloud:null});
  const {data,error}=await admin.from("learn_progress_snapshots").select("snapshot,revision").eq("id",a.id).single();
  expect(error).toBeNull();expect(data!.revision).toBe(1);expect(data!.snapshot.word_form.solved["wf-position-noun-1"].isCorrect).toBe(true);
 }finally{await other.close();for(const id of ids)await admin.auth.admin.deleteUser(id);}
});
