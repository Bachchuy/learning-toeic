import { describe, it, expect } from "vitest";
import {collectExportRows,PERSONAL_EXPORT_TABLES,buildPersonalExport,type PersonalDatasets,type ExportRow} from "./profile-export";
describe("personal export",()=>{
  const rows=Array.from({length:1203},(_,i)=>({id:String(i),value:i}));
  const page=(from:number,to:number)=>Promise.resolve({data:rows.slice(from,to+1),count:rows.length,error:null});
  it("collects every page beyond API row cap",async()=>expect(await collectExportRows(page)).toEqual(rows));
  it("rejects a truncated page and changing total",async()=>{
    await expect(collectExportRows(async()=>({data:[rows[0]],count:2,error:null}))).rejects.toThrow();
    await expect(collectExportRows(async(from,to)=>({...await page(from,to),count:from?1204:1203}))).rejects.toThrow();
  });
  it("rejects errors, missing count, duplicates and limit overflow",async()=>{
    await expect(collectExportRows(async()=>({data:null,count:null,error:"failed"}))).rejects.toThrow();
    await expect(collectExportRows(async()=>({data:[rows[0],rows[0]],count:2,error:null}))).rejects.toThrow();
    await expect(collectExportRows(page,500,1000)).rejects.toThrow();
  });
  it("handles composite session membership and empty datasets",async()=>{
    const data=[{session_id:"a",order_index:0},{session_id:"b",order_index:0}];
    expect(await collectExportRows(async()=>({data,count:2,error:null}))).toEqual(data);
    expect(await collectExportRows(async()=>({data:[],count:0,error:null}))).toEqual([]);
  });
  it("uses explicit datasets and no shared answer or auth tables",()=>{
    const data=Object.fromEntries(PERSONAL_EXPORT_TABLES.map(([table])=>[table,[] as ExportRow[]])) as PersonalDatasets;
    data.attempts=[{id:"a",selected_index:1}];
    const result=buildPersonalExport("sample@example.com","a","2026-12-11T00:00:00Z",data);
    expect(result.version).toBe("2.0");expect(result.counts.attempts).toBe(1);
    expect(PERSONAL_EXPORT_TABLES.map(([table])=>table)).not.toContain("question_answers");
    expect(PERSONAL_EXPORT_TABLES.map(([table])=>table)).not.toContain("exam_set_answers");
    expect(PERSONAL_EXPORT_TABLES.every(([, , , columns])=>!columns.includes("*")&&!columns.includes("detailed_results"))).toBe(true);
  });
});
