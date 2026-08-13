import type { Category } from "@/lib/engine/types";

export const CATEGORY_LABELS: Record<"en" | "ar", Record<Category, string>> = {
  en: {
    parsing: "ATS parsing",
    structure: "Structure",
    formatting: "Formatting",
    contact: "Contact details",
    experience: "Experience",
    impact: "Achievement impact",
    skills: "Skills",
    language: "Language quality",
    consistency: "Consistency",
    keywords: "Keywords",
    job_match: "Job match"
  },
  ar: {
    parsing: "قابلية القراءة بواسطة ATS",
    structure: "هيكلة السيرة",
    formatting: "التنسيق",
    contact: "بيانات التواصل",
    experience: "الخبرات",
    impact: "قوة الإنجازات",
    skills: "المهارات",
    language: "جودة اللغة",
    consistency: "الاتساق",
    keywords: "الكلمات المفتاحية",
    job_match: "مطابقة الوظيفة"
  }
};
