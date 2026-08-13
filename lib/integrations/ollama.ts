import type { AnalysisResult } from "@/lib/engine/types";

export async function enrichWithLocalLLM(result: AnalysisResult, cvText: string) {
  const base = process.env.OLLAMA_BASE_URL;
  const model = process.env.OLLAMA_MODEL;
  if (!base || !model) return null;
  const prompt = `You are a CV writing assistant. Do not invent facts. Improve the wording of the deterministic findings below. Return JSON only.\nFindings: ${JSON.stringify(result.findings)}\nCV excerpt: ${cvText.slice(0,6000)}`;
  const response = await fetch(`${base}/api/generate`, { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({model,prompt,stream:false,format:"json"}) });
  if (!response.ok) throw new Error("Local LLM enrichment failed");
  return response.json();
}
