import { NextResponse } from "next/server";
import { analyzeCV } from "@/lib/engine/analyze";
import { extractText } from "@/lib/parser/extract";
import { persistReport } from "@/lib/integrations/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    const pastedText = String(form.get("text") || "").trim();
    const jobDescription = String(form.get("jobDescription") || "").trim();
    const preferredLanguage = String(form.get("language") || "auto") as "auto"|"en"|"ar";
    let text = pastedText;
    let fileName: string | undefined;
    if (file instanceof File && file.size > 0) {
      if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error:"File must be smaller than 8 MB." },{status:400});
      text = await extractText(file);
      fileName = file.name;
    }
    if (text.length < 80) return NextResponse.json({ error:"We could not extract enough CV text. Upload a text-based PDF/DOCX or paste the CV text." },{status:400});
    const result = analyzeCV({ text, jobDescription: jobDescription || undefined, preferredLanguage, fileName });
    await persistReport(result,text,jobDescription || undefined).catch(()=>null);
    return NextResponse.json({ result });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error:error instanceof Error?error.message:"Analysis failed." },{status:500});
  }
}
