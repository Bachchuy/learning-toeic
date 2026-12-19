/** Release gate: explicit local dry-run only. No ambient DATABASE_URL or .env.local. */
export function planLocalMigration(args:string[],urlValue:string|undefined){
 if(args.length!==1||!args[0].startsWith("--target="))throw new Error("Provide one explicit --target=127.0.0.1:PORT/DATABASE. Apply is locked.");
 let u:URL;
 try{u=new URL(urlValue??"")}catch{throw new Error("Set MIGRATION_DATABASE_URL explicitly for the local database.")}
 if(!["postgres:","postgresql:"].includes(u.protocol)||!["127.0.0.1","[::1]"].includes(u.hostname)||!u.port||u.search||u.hash||!/^\/[a-zA-Z0-9_]+$/.test(u.pathname)||!u.username)throw new Error("Only a literal loopback host, explicit port and database are allowed; URL options are prohibited.");
 const target=u.host+u.pathname;
 if(args[0]!=="--target="+target)throw new Error("Target confirmation does not match the connection.");
 return {target,cliArgs:["db","push","--db-url",u.href,"--dry-run"]};
}
