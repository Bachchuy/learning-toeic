// Run against an already-running Supabase CLI local stack only.
// Does not start/stop Docker, copy .env files, commit, push, deploy, or seed production.
const {execFileSync,execSync,spawnSync}=require("node:child_process");
const fs=require("node:fs"),path=require("node:path"),{randomUUID}=require("node:crypto");
const root=path.resolve(__dirname,"..");
const mode=process.argv[2]??"all";
if(!["all","e2e","privacy","desktop","mobile","learn"].includes(mode))throw Error("Usage: node scripts/check-release-local.cjs [all|e2e|privacy|desktop|mobile|learn]");
const git=(args,cwd=root)=>execFileSync("git",args,{cwd,encoding:"utf8",stdio:["ignore","pipe","pipe"]});
const status=JSON.parse(execSync("npx --yes supabase@3.6.0 status -o json",{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"]}));
const url=status.API_URL??status.PROJECT_URL;
// Fixed local CLI ports only; 56421 is the isolated Windows QA alternative.
if(!["http://127.0.0.1:54321","http://localhost:54321","http://127.0.0.1:56421","http://localhost:56421"].includes(url))throw Error("Refusing non-local database");
const anon=status.PUBLISHABLE_KEY??status.ANON_KEY,service=status.SECRET_KEY??status.SERVICE_ROLE_KEY;
if(!anon||!service)throw Error("Missing local keys");
const env={...process.env,NEXT_PUBLIC_SUPABASE_URL:url,NEXT_PUBLIC_SUPABASE_ANON_KEY:anon,SUPABASE_SERVICE_ROLE_KEY:service,TEST_SUPABASE_URL:url,TEST_SUPABASE_ANON_KEY:anon,TEST_SUPABASE_SERVICE_ROLE_KEY:service,PLAYWRIGHT_TEST_BASE_URL:mode==="learn"?"http://127.0.0.1:3011":"http://127.0.0.1:3001",PLAYWRIGHT_TEST_PRODUCTION_BUILD:"1",RUN_LIVE_DB_TESTS:"0"};
const worktree=path.join(path.dirname(root),"learning-toeic-rc-"+randomUUID().slice(0,8));
let created=false;
function run(command,overrides={}){
  const result=spawnSync(command,{cwd:worktree,shell:true,stdio:"inherit",env:{...env,...overrides}});
  if(result.status!==0)throw Error("Local gate failed: "+command);
}
try{
  git(["worktree","add","--detach",worktree,"HEAD"]);created=true;
  // Include both staged and unstaged changes relative to the checked-out HEAD.
  const paths=[...new Set((git(["diff","--name-only","-z","HEAD","--"])+git(["ls-files","-o","--exclude-standard","-z"])).split("\0").filter(Boolean))];
  const allowed=/^(src\/|e2e\/|tests\/|public\/|supabase\/(?:migrations|tests)\/|docs\/|scripts\/|(?:package(?:-lock)?\.json|playwright\.config\.ts|vitest\.config\.mts|next\.config\.ts|tsconfig\.json|eslint\.config\.mjs|postcss\.config\.mjs)$)/;
  for(const name of paths.filter(p=>allowed.test(p))){
    if(name.split("/").some(s=>s.startsWith(".env"))||/\.(pem|key|pfx)$/i.test(name))throw Error("Unexpected credential-like file in test snapshot");
    const source=path.join(root,name),dest=path.join(worktree,name);
    if(!fs.existsSync(source)){fs.rmSync(dest,{force:true});continue;}
    if(!fs.lstatSync(source).isFile())throw Error("Non-regular file in snapshot");
    fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(source,dest);
  }
  for(const file of fs.readdirSync(worktree))if(file.startsWith(".env")&&file!==".env.example")throw Error("Unexpected env file in worktree");
  run("npm ci --no-audit --no-fund --prefer-offline");
  run("npm run build");
  if(mode==="all"){
    run("npm run typecheck");run("npm run lint -- --max-warnings 0");run("npm run test -- --reporter=dot --maxWorkers=2");
    run("npx vitest run tests/remediation-integration.test.ts",{RUN_LIVE_DB_TESTS:"1"});
  }
  if(mode==="learn")run("npx playwright test e2e/learn-progress-sync.spec.ts e2e/learn-ui-ux.spec.ts e2e/privacy-lifecycle.spec.ts --workers=1");
  else if(mode==="privacy")run("npx playwright test e2e/privacy-lifecycle.spec.ts --workers=1");
  else if(mode==="desktop")run('npx playwright test --project="Desktop Chrome (1280px)" --workers=1');
  else if(mode==="mobile")run('npx playwright test --project="Mobile Small (360px - D-05)" --workers=1');
  else run("npx playwright test --workers=1");
}finally{
  if(created)git(["worktree","remove","--force",worktree]);
}
