import {spawnSync} from "node:child_process";
import {planLocalMigration} from "../src/core/migration-target";
try{
 const plan=planLocalMigration(process.argv.slice(2),process.env.MIGRATION_DATABASE_URL);
 // No npx auto-install, shell interpolation, raw child output or inherited database/CLI target overrides.
 const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>! /^(PG|SUPABASE_|DATABASE_URL|MIGRATION_DATABASE_URL)/i.test(k)));
 const result=spawnSync("supabase",plan.cliArgs,{shell:false,stdio:"ignore",env,timeout:120000});
 if(result.status!==0||result.error)throw new Error("Local dry-run did not complete. Check installed Supabase executable and local database. No apply attempted.");
 console.log("Local dry-run completed for "+plan.target+". No migrations applied. Release apply is locked.");
}catch(error){
 console.error(error instanceof Error?error.message:"Migration blocked.");
 process.exitCode=1;
}
