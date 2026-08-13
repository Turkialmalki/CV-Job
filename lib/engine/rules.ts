import type { AnalysisInput, Category, Finding, Language, ScoreBreakdownItem } from "./types";
import { CATEGORY_LABELS } from "@/lib/i18n/labels";
import { normalizeArabic, tokenize, unique } from "./text";

const SECTION_TERMS = {
  experience: ["experience", "work experience", "professional experience", "employment", "الخبرات", "الخبرات العملية", "الخبرة المهنية"],
  education: ["education", "academic", "التعليم", "المؤهلات", "المؤهلات العلمية"],
  skills: ["skills", "technical skills", "core competencies", "المهارات", "المهارات التقنية"],
  projects: ["projects", "selected projects", "المشاريع"],
  certifications: ["certifications", "certificates", "الشهادات", "الشهادات المهنية"],
  summary: ["summary", "profile", "professional summary", "about", "نبذة", "الملخص", "الملخص المهني"]
};

const ACTION_VERBS = [
  "led","built","developed","delivered","designed","implemented","launched","improved","reduced","increased","optimized","managed","created","owned","architected","automated","migrated","scaled",
  "قدت","طورت","نفذت","اطلقت","حسنت","ادرت","صممت","بنيت","انشات","رفعت","خفضت","حققت","اشرفت"
];

const STOPWORDS = new Set(["and","the","with","for","from","that","this","are","was","were","your","you","our","a","an","to","of","in","on","at","or","as","by","is","be","will","we","عن","في","من","على","الى","إلى","و","او","أو","مع","هذه","هذا","التي","الذي","تم"]);

function hasAny(text: string, terms: string[]) {
  const low = normalizeArabic(text.toLowerCase());
  return terms.some(term => low.includes(normalizeArabic(term.toLowerCase())));
}

export function detectSections(text: string) {
  return Object.entries(SECTION_TERMS).filter(([, terms]) => hasAny(text, terms)).map(([key]) => key);
}

function keywordOverlap(cv: string, jd: string) {
  const cvTokens = new Set(tokenize(cv).filter(t => t.length > 2 && !STOPWORDS.has(t)));
  const jdTokens = tokenize(jd).filter(t => t.length > 2 && !STOPWORDS.has(t));
  const frequencies = new Map<string, number>();
  for (const token of jdTokens) frequencies.set(token, (frequencies.get(token) || 0) + 1);
  const important = [...frequencies.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 35).map(([k])=>k);
  const matched = important.filter(k => cvTokens.has(k));
  const missing = important.filter(k => !cvTokens.has(k));
  return { score: important.length ? Math.round((matched.length / important.length) * 100) : 0, matched, missing };
}

function finding(id: string, category: Category, severity: Finding["severity"], scoreImpact: number, title: string, description: string, recommendation: string, premium=false, evidence?: Finding["evidence"]): Finding {
  return { id, category, severity, scoreImpact, title, description, recommendation, premium, evidence };
}

export function runRules(input: AnalysisInput, language: Language) {
  const lang: "en"|"ar" = language === "ar" ? "ar" : "en";
  const text = input.text;
  const low = normalizeArabic(text.toLowerCase());
  const words = tokenize(text).length;
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean);
  const bullets = lines.filter(l => /^[•●▪◦\-*–—]/.test(l));
  const numbersInBullets = bullets.filter(l => /\b\d+(?:[.,]\d+)?\s*(?:%|k|m|b|sar|usd|users?|customers?|projects?|teams?|x)?\b/i.test(l));
  const actionBullets = bullets.filter(l => ACTION_VERBS.some(v => normalizeArabic(l.toLowerCase()).includes(normalizeArabic(v))));
  const sections = detectSections(text);
  const findings: Finding[] = [];

  const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text);
  const phone = /(?:\+?\d[\s().-]?){8,15}/.test(text);
  const linkedin = /linkedin\.com\/(?:in|pub)\//i.test(text);

  if (!email) findings.push(finding("CONTACT-EMAIL-001","contact","high",-4,lang==="ar"?"البريد الإلكتروني غير واضح":"Email address not detected",lang==="ar"?"لم يتمكن المحلل من اكتشاف بريد إلكتروني صالح.":"The parser could not detect a valid email address.",lang==="ar"?"أضف بريدًا إلكترونيًا نصيًا واضحًا أعلى السيرة.":"Add a plain-text email address near the top of the CV."));
  if (!phone) findings.push(finding("CONTACT-PHONE-002","contact","medium",-3,lang==="ar"?"رقم الجوال غير واضح":"Phone number not detected",lang==="ar"?"قد يفشل مسؤول التوظيف في التواصل معك بسرعة.":"Recruiters may not be able to reach you quickly.",lang==="ar"?"أضف رقم الجوال مع مفتاح الدولة.":"Add a phone number including country code."));
  if (!linkedin) findings.push(finding("CONTACT-LINKEDIN-003","contact","low",-1,lang==="ar"?"رابط LinkedIn غير موجود":"LinkedIn URL not detected",lang==="ar"?"إضافة الرابط تجعل التحقق من ملفك المهني أسهل.":"A profile link makes professional verification easier.",lang==="ar"?"أضف رابط LinkedIn مخصصًا ونظيفًا.":"Add a clean custom LinkedIn profile URL.",true));

  if (!sections.includes("experience")) findings.push(finding("STRUCT-EXP-001","structure","critical",-12,lang==="ar"?"قسم الخبرات غير مكتشف":"Experience section not detected",lang==="ar"?"أنظمة التوظيف تعتمد على أقسام واضحة لفهم التسلسل المهني.":"ATS parsers rely on recognizable sections to understand career history.",lang==="ar"?"استخدم عنوانًا قياسيًا مثل «الخبرات العملية».":"Use a standard heading such as “Professional Experience”."));
  if (!sections.includes("education")) findings.push(finding("STRUCT-EDU-002","structure","medium",-5,lang==="ar"?"قسم التعليم غير مكتشف":"Education section not detected",lang==="ar"?"لم يظهر قسم تعليمي واضح.":"No clear education section was found.",lang==="ar"?"استخدم عنوان «المؤهلات العلمية» أو «التعليم».":"Use a standard “Education” heading."));
  if (!sections.includes("skills")) findings.push(finding("STRUCT-SKILLS-003","structure","high",-7,lang==="ar"?"قسم المهارات غير مكتشف":"Skills section not detected",lang==="ar"?"قد يؤدي ذلك إلى ضعف التقاط الكلمات المفتاحية.":"This can reduce keyword discoverability.",lang==="ar"?"أضف قسم مهارات موجزًا ومحددًا.":"Add a concise, targeted skills section."));

  if (words < 180) findings.push(finding("CONTENT-LENGTH-001","experience","high",-8,lang==="ar"?"السيرة قصيرة جدًا":"CV appears too thin",lang==="ar"?`تم رصد نحو ${words} كلمة فقط.`:`Only about ${words} words were detected.`,lang==="ar"?"أضف سياقًا وإنجازات للخبرات الأكثر صلة.":"Add context and outcomes to the most relevant experience."));
  if (words > 1400) findings.push(finding("CONTENT-LENGTH-002","experience","medium",-5,lang==="ar"?"السيرة طويلة ومزدحمة":"CV may be overly dense",lang==="ar"?`تم رصد نحو ${words} كلمة.`:`About ${words} words were detected.`,lang==="ar"?"اختصر التكرار وركز على آخر وأهم الخبرات.":"Remove repetition and prioritize recent, relevant experience."));

  if (bullets.length < 4) findings.push(finding("IMPACT-BULLETS-001","impact","high",-8,lang==="ar"?"استخدام النقاط محدود":"Limited achievement bullets",lang==="ar"?"تنسيق الخبرات كنقاط يسهل القراءة السريعة.":"Scannable achievement bullets make experience easier to evaluate.",lang==="ar"?"حوّل المسؤوليات الأساسية إلى نقاط قصيرة تبدأ بفعل قوي.":"Convert key responsibilities into concise bullets starting with strong verbs."));
  if (bullets.length >= 4 && numbersInBullets.length / bullets.length < .22) findings.push(finding("IMPACT-METRICS-002","impact","high",-10,lang==="ar"?"الإنجازات تفتقد للأرقام":"Achievements lack measurable impact",lang==="ar"?`فقط ${numbersInBullets.length} من ${bullets.length} نقاط تحتوي على نتائج قابلة للقياس.`:`Only ${numbersInBullets.length} of ${bullets.length} bullets contain measurable results.`,lang==="ar"?"أضف أرقامًا مثل النسبة، الوقت، التكلفة، حجم الفريق أو عدد المستخدمين حيثما كان ذلك حقيقيًا.":"Add truthful metrics such as percentage, time, cost, team size or user scale.",false,{ bullets: bullets.length, quantifiedBullets: numbersInBullets.length }));
  if (bullets.length >= 4 && actionBullets.length / bullets.length < .45) findings.push(finding("IMPACT-VERBS-003","impact","medium",-5,lang==="ar"?"بداية النقاط ليست قوية بما يكفي":"Bullets need stronger action language",lang==="ar"?"عدد كبير من النقاط لا يبدأ أو لا يتضمن أفعال إنجاز قوية.":"Many bullets do not use strong accomplishment-oriented verbs.",lang==="ar"?"ابدأ بالناتج أو الفعل الذي قدته بدل عبارات «مسؤول عن».":"Lead with what you delivered rather than “responsible for”.",true));

  const firstPerson = /(\bi\b|\bmy\b|\bme\b|انا|أنا|قمت ب)/i.test(text);
  if (firstPerson) findings.push(finding("LANG-VOICE-001","language","low",-2,lang==="ar"?"استخدام ضمير المتكلم":"First-person phrasing detected",lang==="ar"?"السيرة المهنية عادة أكثر قوة بصياغة مباشرة بلا ضمائر.":"Resume writing is usually tighter without first-person pronouns.",lang==="ar"?"احذف «أنا / قمت بـ» وابدأ بالفعل مباشرة.":"Remove “I/my” and start directly with the action."));

  const suspiciousTables = /\|.*\|/.test(text) || /\t{2,}/.test(text);
  if (suspiciousTables) findings.push(finding("FORMAT-TABLE-001","formatting","medium",-5,lang==="ar"?"تنسيق جدولي محتمل":"Possible table-based formatting",lang==="ar"?"الجداول قد تسبب ترتيب قراءة غير متوقع في بعض المحللات.":"Tables can create unexpected reading order in some parsers.",lang==="ar"?"استخدم تخطيطًا أحادي العمود للنصوص الأساسية.":"Use a single-column structure for core resume content.",true));

  let job = null as ReturnType<typeof keywordOverlap> | null;
  if (input.jobDescription?.trim()) {
    job = keywordOverlap(text, input.jobDescription);
    if (job.score < 55) findings.push(finding("JOB-MATCH-001","job_match","high",-10,lang==="ar"?"مطابقة الوظيفة منخفضة":"Low job-description match",lang==="ar"?`تغطية الكلمات المهمة تقارب ${job.score}٪.`:`Important keyword coverage is about ${job.score}%.`,lang==="ar"?"أعد ترتيب وتخصيص المهارات والإنجازات التي تملكها فعلًا بحسب الوصف الوظيفي.":"Reorder and tailor truthful skills and achievements around the job description.",false,{ matchScore: job.score, missingKeywords: job.missing.slice(0,10).join(", ") }));
    else if (job.score < 75) findings.push(finding("JOB-MATCH-002","job_match","medium",-4,lang==="ar"?"هناك فجوات كلمات مفتاحية":"Some role keywords are underrepresented",lang==="ar"?`المطابقة الحالية ${job.score}٪ مع وجود كلمات مهمة غير ممثلة.`:`Current match is ${job.score}% with several important terms underrepresented.`,lang==="ar"?"أضف الكلمات ذات الصلة فقط عندما تعكس خبرتك الحقيقية.":"Add relevant terms only where they accurately reflect your experience.",true,{ missingKeywords: job.missing.slice(0,8).join(", ") }));
  }

  const categories: Category[] = ["parsing","structure","formatting","contact","experience","impact","skills","language","consistency","keywords","job_match"];
  const weights: Partial<Record<Category,number>> = { parsing:15, structure:10, formatting:10, contact:5, experience:15, impact:10, skills:10, language:5, consistency:5, keywords:5, job_match:10 };
  const breakdown: ScoreBreakdownItem[] = categories
    .filter(c => c !== "job_match" || !!input.jobDescription?.trim())
    .map(c => {
      const penalties = findings.filter(f=>f.category===c).reduce((s,f)=>s+Math.abs(f.scoreImpact),0);
      let base = 100;
      if (c === "parsing") base = text.length > 200 ? 96 : 55;
      if (c === "skills") base = sections.includes("skills") ? 88 : 42;
      if (c === "consistency") base = 90;
      if (c === "keywords") base = job ? Math.max(45, job.score) : 80;
      if (c === "job_match" && job) base = job.score;
      return { key:c, label:CATEGORY_LABELS[lang][c], score:Math.max(20,Math.min(100,base-penalties*2.1)), weight:weights[c] || 5 };
    });

  return { findings, breakdown, sections, job };
}
