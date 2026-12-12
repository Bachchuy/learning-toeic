import {test,expect} from "@playwright/test";
import {createClient} from "@supabase/supabase-js";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL??"";
const key=process.env.SUPABASE_SERVICE_ROLE_KEY??"";
// Only the standard local CLI port and the explicitly approved isolated QA port.
const local=/^http:\/\/(127\.0\.0\.1|localhost):(?:54321|56421)$/.test(url)&&!!key;

test("Personal export exceeds 1000 rows, isolates users, logout and confirmed deletion cascade",async({page})=>{
  test.skip(!local,"Local synthetic accounts only");
  test.setTimeout(90000);
  const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const ids:string[]=[];
  let examId:string|undefined;
  const password="RC02Synthetic!123";
  const create=async()=>{
    const email="rc02-"+randomUUID()+"@example.com";
    const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true});
    expect(error).toBeNull();ids.push(data.user!.id);return {email,id:data.user!.id};
  };
  const signIn=async(email:string)=>{
    await page.goto("/login");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button",{name:"Đăng nhập",exact:true}).click();
    await page.waitForURL(u=>u.pathname==="/");
  };
  try{
    const a=await create(),b=await create();
    const {data:q,error:qe}=await admin.from("questions").select("id,tag_id").eq("part",5).eq("status","published").limit(1).single();
    expect(qe).toBeNull();
    const {data:s,error:se}=await admin.from("practice_sessions").insert({user_id:a.id,tag_id:q!.tag_id,total_questions:1}).select("id").single();
    expect(se).toBeNull();
    expect((await admin.from("session_questions").insert({session_id:s!.id,question_id:q!.id,order_index:1})).error).toBeNull();
    const attempts=Array.from({length:1203},(_,i)=>({user_id:a.id,session_id:i===0?s!.id:null,question_id:q!.id,tag_id:q!.tag_id,selected_index:i%4,is_correct:i%2===0}));
    for(let i=0;i<attempts.length;i+=500)expect((await admin.from("attempts").insert(attempts.slice(i,i+500))).error).toBeNull();
    expect((await admin.from("attempts").insert({user_id:b.id,question_id:q!.id,tag_id:q!.tag_id,selected_index:0,is_correct:true})).error).toBeNull();
    const {data:note,error:ne}=await admin.from("notebooks").insert({user_id:a.id,name:"RC02 notebook"}).select("id").single();
    expect(ne).toBeNull();
    expect((await admin.from("vocab_entries").insert([{user_id:a.id,word:"rcfixture",lemma:"rcfixture",meaning:"A-only fixture",notebook_id:note!.id},{user_id:b.id,word:"rcprivate",lemma:"rcprivate",meaning:"B-private-marker"}])).error).toBeNull();
    const {data:exam,error:ee}=await admin.from("exam_sets").insert({slug:"rc02-"+randomUUID(),title:"RC02 synthetic exam",exam_type:"reading_only",duration_minutes:75,total_questions:100,parts_summary:{part5:30,part6:16,part7:54,totalReading:100},content:{reading:{}},status:"published"}).select("id").single();
    expect(ee).toBeNull();examId=exam!.id;
    expect((await admin.from("exam_attempts").insert({user_id:a.id,exam_set_id:examId,status:"completed",user_answers:{"synthetic-1":1},score_reading:100,detailed_results:{private_marker:"NOT-EXPORT-ME"}})).error).toBeNull();
    expect((await admin.from("events").insert({user_id:a.id,event_name:"review_started",metadata:{private_marker:"NOT-EXPORT-ME"}})).error).toBeNull();
    expect((await admin.from("user_feedback").insert({user_id:a.id,category:"other",message:"RC02 synthetic feedback"})).error).toBeNull();
    expect((await admin.from("learn_progress_snapshots").insert([{id:a.id,snapshot:{word_form:{solved:{},recallMode:true}}},{id:b.id,snapshot:{word_form:{solved:{},recallMode:false,position:{part:0,step:"B-private-marker"}}}}])).error).toBeNull();
    await signIn(a.email);
    await page.goto("/profile");
    const downloaded=page.waitForEvent("download");
    await page.getByRole("button",{name:"Xuất dữ liệu JSON"}).click();
    const file=await downloaded;
    const raw=await readFile((await file.path())!,"utf8");
    const payload=JSON.parse(raw);
    expect(payload.version).toBe("2.0");
    expect(payload.account.id).toBe(a.id);
    expect(payload.counts.attempts).toBe(1203);
    expect(payload.datasets.learn_progress_snapshots).toHaveLength(1);
    expect(payload.datasets.learn_progress_snapshots[0].snapshot.word_form.recallMode).toBe(true);
    expect(payload.datasets.session_questions).toEqual([{session_id:s!.id,question_id:q!.id,order_index:1}]);
    expect(payload.counts.notebooks).toBeGreaterThan(0);
    expect(payload.datasets.vocab_entries.some((v:{word:string})=>v.word==="rcfixture")).toBe(true);
    expect(payload.datasets.review_cards.length).toBeGreaterThan(0);
    expect(payload.datasets.exam_attempts[0].user_answers).toEqual({"synthetic-1":1});
    expect(payload.datasets.user_feedback.some((v:{message:string})=>v.message==="RC02 synthetic feedback")).toBe(true);
    expect(raw).not.toContain(b.id);expect(raw).not.toContain("B-private-marker");expect(raw).not.toContain("NOT-EXPORT-ME");
    await page.getByRole("button",{name:"Đăng xuất",exact:true}).click();
    await page.waitForURL(u=>u.pathname==="/login");
    await page.goto("/profile");
    await expect(page).toHaveURL(/\/login\?next=/);
    await signIn(a.email);await page.goto("/profile");
    await page.getByRole("button",{name:"Xóa tài khoản vĩnh viễn",exact:true}).click();
    const dialog=page.getByRole("dialog");
    const confirm=dialog.getByRole("button",{name:"Xóa vĩnh viễn",exact:true});
    await expect(confirm).toBeDisabled();
    await dialog.getByLabel(/Nhập XOA/).fill("XOA");
    await confirm.click();
    await page.waitForURL(u=>u.pathname==="/login",{timeout:15000});
    await page.goto("/profile");await expect(page).toHaveURL(/\/login\?next=/);
    for(const [table,column] of [["profiles","id"],["learn_progress_snapshots","id"],["attempts","user_id"],["notebooks","user_id"],["vocab_entries","user_id"],["review_cards","user_id"],["practice_sessions","user_id"],["exam_attempts","user_id"],["events","user_id"],["user_feedback","user_id"],["card_reviews","user_id"],["question_reports","user_id"]]){
      const {count,error}=await admin.from(table).select("*",{count:"exact",head:true}).eq(column,a.id);
      expect(error,table).toBeNull();expect(count,table).toBe(0);
    }
    expect((await admin.from("session_questions").select("*",{count:"exact",head:true}).eq("session_id",s!.id)).count).toBe(0);
    expect((await admin.from("attempts").select("*",{count:"exact",head:true}).eq("user_id",b.id)).count).toBe(1);
    await signIn(b.email);await page.goto("/profile");
    await expect(page.getByRole("heading",{name:"Hồ sơ cá nhân"})).toBeVisible();
  }finally{
    for(const id of ids)await admin.auth.admin.deleteUser(id);
    if(examId)await admin.from("exam_sets").delete().eq("id",examId);
  }
});
