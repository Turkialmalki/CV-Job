import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/integrations/supabase";

export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: Promise<{id:string}> }) {
  const { id } = await params;
  const db = getAdminSupabase();
  if (!db) return NextResponse.json({error:"Report persistence is not configured."},{status:404});
  const { data, error } = await db.from("cv_reports").select("result_json").eq("id",id).single();
  if (error || !data) return NextResponse.json({error:"Report not found."},{status:404});
  return NextResponse.json({result:data.result_json});
}
