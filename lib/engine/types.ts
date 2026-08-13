export type Language = "en" | "ar" | "mixed";
export type Severity = "info" | "low" | "medium" | "high" | "critical";
export type Category = "parsing" | "structure" | "formatting" | "contact" | "experience" | "impact" | "skills" | "language" | "consistency" | "keywords" | "job_match";

export interface Finding {
  id: string;
  category: Category;
  severity: Severity;
  scoreImpact: number;
  title: string;
  description: string;
  recommendation: string;
  evidence?: Record<string, string | number | boolean>;
  premium?: boolean;
}

export interface ScoreBreakdownItem {
  key: Category;
  label: string;
  score: number;
  weight: number;
}

export interface AnalysisInput {
  text: string;
  jobDescription?: string;
  preferredLanguage?: "auto" | "en" | "ar";
  fileName?: string;
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  language: Language;
  overallScore: number;
  atsReadiness: number;
  cvQuality: number;
  jobMatch: number | null;
  verdict: "excellent" | "strong" | "good" | "needs_work" | "weak";
  summary: string;
  breakdown: ScoreBreakdownItem[];
  findings: Finding[];
  metadata: {
    words: number;
    pagesEstimate: number;
    detectedSections: string[];
    fileName?: string;
  };
}
