import {describe,it,expect} from "vitest";
import {planLocalMigration} from "./migration-target";
describe("local migration guard",()=>{
 const args=["--target=127.0.0.1:54322/postgres"],url="postgresql://postgres:dummy@127.0.0.1:54322/postgres";
 it("allows explicit matching loopback dry-run only",()=>{
  expect(planLocalMigration(args,url).cliArgs).toEqual(["db","push","--db-url",url,"--dry-run"]);
 });
 it("blocks absent confirmation, apply, mismatched destination, remote or URL options",()=>{
  for(const a of [[],["--apply"],[...args,"--apply"],["--target=127.0.0.1:54323/postgres"]])expect(()=>planLocalMigration(a,url)).toThrow();
  for(const u of [undefined,"postgresql://postgres@remote.example:5432/postgres","postgresql://postgres@localhost:5432/postgres",url+"?host=remote.example",url+"#x","postgresql://postgres@127.0.0.1/postgres"])expect(()=>planLocalMigration(args,u)).toThrow();
 });
 it("does not expose URL credentials in error messages",()=>{
  expect(()=>planLocalMigration(args,"postgresql://postgres:private-secret@remote.example:5432/postgres")).toThrow(/Only a literal loopback/);
 });
});
