import { randomUUID } from "crypto";
import type { AnalysisInput, AnalysisResult } from "./types";
import { detectLanguage, normalizeWhitespace, tokenize } from "./text";
import { runRules } from "./rules";

function weighted(items: {score:number;weight:number}[]) {
  const denominator = items.reduce((s,i)=>s+i.weight,0) || 1;
  return Math.round(items.reduce((s,i)=>s+i.score*i.weight,0)/denominator);
}

export function analyzeCV(raw: AnalysisInput): AnalysisResult {
  const text = normalizeWhitespace(raw.text);
  const detected = detectLanguage(text);
  const language = raw.preferredLanguage && raw.preferredLanguage !== "auto" ? raw.preferredLanguage : detected;
  const { findings, breakdown, sections, job } = runRules({ ...raw, text }, language);
  const atsKeys = new Set(["parsing","structure","formatting","contact","skills","keywords"]);
  const qualityKeys = new Set(["experience","impact","language","consistency","skills"]);
  const atsReadiness = weighted(breakdown.filter(i=>atsKeys.has(i.key)));
  const cvQuality = weighted(breakdown.filter(i=>qualityKeys.has(i.key)));
  const jobMatch = job ? job.score : null;
  const overallScore = Math.round(jobMatch == null ? atsReadiness*.48 + cvQuality*.52 : atsReadiness*.35 + cvQuality*.40 + jobMatch*.25);
  const verdict: AnalysisResult["verdict"] = overallScore>=90?"excellent":overallScore>=80?"strong":overallScore>=68?"good":overallScore>=52?"needs_work":"weak";
  const ar = language === "ar";
  const summary = ar
    ? overallScore >= 80 ? "سيرتك قوية إجمالًا، مع فرص محددة لرفع وضوح الإنجازات ومطابقة الوظائف المستهدفة." : "لديك أساس جيد، لكن هناك تحسينات مؤثرة قد ترفع قابلية القراءة بواسطة ATS وقوة العرض أمام مسؤولي التوظيف."
    : overallScore >= 80 ? "Your CV is strong overall, with targeted opportunities to improve achievement clarity and role alignment." : "You have a solid base, but several high-impact improvements could strengthen ATS readability and recruiter appeal.";

  return {
    id: randomUUID(), createdAt:new Date().toISOString(), language: detected, overallScore, atsReadiness, cvQuality, jobMatch, verdict, summary,
    breakdown, findings: findings.sort((a,b)=>Math.abs(b.scoreImpact)-Math.abs(a.scoreImpact)),
    metadata:{ words: tokenize(text).length, pagesEstimate:Math.max(1,Math.ceil(tokenize(text).length/520)), detectedSections:sections, fileName:raw.fileName }
  };
}
