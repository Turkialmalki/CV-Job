import { createClient } from "@supabase/supabase-js";
import type { AnalysisResult } from "@/lib/engine/types";

export function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url,key,{auth:{persistSession:false}});
}

export async function persistReport(result: AnalysisResult, sourceText: string, jobDescription?: string) {
  const db = getAdminSupabase();
  if (!db) return { persisted:false };
  const { error } = await db.from("cv_reports").insert({ id:result.id, language:result.language, overall_score:result.overallScore, ats_score:result.atsReadiness, quality_score:result.cvQuality, job_match_score:result.jobMatch, verdict:result.verdict, source_text:sourceText, job_description:jobDescription || null, result_json:result });
  if (error) throw error;
  return { persisted:true };
}
