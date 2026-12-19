/** Explicit allowlist: never select auth tokens, shared answer keys or raw exam grading detail. */
export const PERSONAL_EXPORT_TABLES = [
  ["profiles","id","id","id,display_name,target_score,role,created_at,updated_at"],
  ["notebooks","user_id","id","id,name,description,color,icon,created_at"],
  ["learn_progress_snapshots","id","id","id,snapshot,revision,updated_at"],
  ["vocab_entries","user_id","id","id,word,lemma,meaning,context_sentence,source_question_id,created_at,part_of_speech,phonetic,context_translation,notebook_id"],
  ["review_cards","user_id","id","id,vocab_entry_id,state,stability,difficulty,due,last_review,reps,lapses,learning_steps,created_at"],
  ["card_reviews","user_id","id","id,card_id,rating,state_before,stability_before,difficulty_before,reviewed_at"],
  ["practice_sessions","user_id","id","id,tag_id,total_questions,completed_at,created_at"],
  ["session_questions",null,"order_index","session_id,question_id,order_index"],
  ["attempts","user_id","id","id,session_id,question_id,tag_id,selected_index,is_correct,answered_at"],
  ["exam_attempts","user_id","id","id,exam_set_id,status,started_at,submitted_at,time_spent_seconds,user_answers,correct_count_listening,correct_count_reading,score_listening,score_reading,total_score,created_at"],
  ["events","user_id","id","id,event_name,created_at"],
  ["question_reports","user_id","id","id,question_id,reason,notes,status,created_at"],
  ["user_feedback","user_id","id","id,category,message,page_path,viewport,status,created_at"],
  ["review_log","admin_id","id","id,question_id,action,previous_status,new_status,notes,created_at"],
] as const;
export type PersonalTable = typeof PERSONAL_EXPORT_TABLES[number][0];
export type ExportRow = Record<string,unknown>;
export type PersonalDatasets = Record<PersonalTable,ExportRow[]>;
/** Exact-count paging fails closed on changing totals, missing/duplicate rows or partial results. */
export async function collectExportRows(
  fetchPage:(from:number,to:number)=>PromiseLike<{data:ExportRow[]|null;count:number|null;error:unknown}>,
  pageSize=500,
  maxRows=100000,
):Promise<ExportRow[]> {
  const rows:ExportRow[]=[];
  let expected:number|null=null;
  const seen=new Set<string>();
  for(let offset=0;;offset+=pageSize){
    const page=await fetchPage(offset,offset+pageSize-1);
    if(page.error||!page.data||page.count===null||page.count>maxRows)throw new Error("Export unavailable or exceeds limit");
    if(expected===null)expected=page.count;
    if(page.count!==expected||page.data.length!==Math.min(pageSize,expected-offset))throw new Error("Export changed during read");
    for(const row of page.data){
      const key=String(row.id??(String(row.session_id)+":"+String(row.order_index)));
      if(seen.has(key))throw new Error("Duplicate export row");
      seen.add(key);rows.push(row);
    }
    if(rows.length===expected)return rows;
  }
}
export function buildPersonalExport(email:string,id:string,startedAt:string,datasets:PersonalDatasets){
  return {
    version:"2.0",exportedAt:new Date().toISOString(),startedAt,
    account:{id,email},
    scope:{description:"Personal account and learning records; not a transactional snapshot.",excluded:["Authentication secrets and provider logs","Shared question banks and answer keys","Raw exam explanations and grading detail","Vocab and event metadata (unreviewed free-form fields)","Browser-only data and backups"]},
    counts:Object.fromEntries(PERSONAL_EXPORT_TABLES.map(([table])=>[table,datasets[table].length])),
    datasets,
  };
}
