import type { Language } from "./types";

const ARABIC_RE = /[\u0600-\u06FF]/g;
const LATIN_RE = /[A-Za-z]/g;

export function normalizeWhitespace(text: string) {
  return text.replace(/\r/g, "\n").replace(/[\t ]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function normalizeArabic(text: string) {
  return text
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "");
}

export function detectLanguage(text: string): Language {
  const ar = (text.match(ARABIC_RE) || []).length;
  const en = (text.match(LATIN_RE) || []).length;
  if (ar === 0 && en === 0) return "en";
  const ratio = ar / Math.max(1, ar + en);
  if (ratio > 0.72) return "ar";
  if (ratio < 0.28) return "en";
  return "mixed";
}

export function tokenize(text: string) {
  return normalizeArabic(text.toLowerCase())
    .replace(/[^\p{L}\p{N}+#.-]+/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function unique<T>(items: T[]) {
  return [...new Set(items)];
}
