"use client";
import { useEffect,useMemo,useState } from "react";
import { useSearchParams } from "next/navigation";
import type { AnalysisResult, Finding } from "@/lib/engine/types";
import { AlertTriangle, CheckCircle2, LockKeyhole, ArrowUpRight } from "lucide-react";

const copy={
 en:{label:"CV INTELLIGENCE REPORT",score:"Overall CV Score",ats:"ATS Readiness",quality:"CV Quality",match:"Job Match",priority:"Priority findings",prioritySub:"Fix these first. They have the largest impact on your score and recruiter readability.",breakdown:"Score breakdown",unlock:"Unlock every recommendation",unlockSub:"Get all hidden fixes, keyword gaps and section-by-section actions for the equivalent of about $5.",button:"Unlock full report",services:"Want me to fix it for you?",servicesSub:"Move from diagnosis to a professionally optimized CV and LinkedIn profile.",cta:"View services",meta:"Analysis details"},
 ar:{label:"تقرير ذكاء السيرة الذاتية",score:"النتيجة الإجمالية",ats:"جاهزية ATS",quality:"جودة السيرة",match:"مطابقة الوظيفة",priority:"أهم الملاحظات",prioritySub:"ابدأ بهذه النقاط لأنها الأعلى تأثيرًا على النتيجة وسهولة قراءة مسؤول التوظيف.",breakdown:"تفاصيل التقييم",unlock:"افتح جميع التوصيات",unlockSub:"احصل على كل التحسينات المخفية وفجوات الكلمات المفتاحية وخطة العمل التفصيلية مقابل ما يعادل نحو 5 دولارات.",button:"فتح التقرير الكامل",services:"تبغاني أضبطها لك؟",servicesSub:"انتقل من التشخيص إلى سيرة وملف LinkedIn محسّنين بشكل احترافي.",cta:"عرض الخدمات",meta:"تفاصيل التحليل"}
};
function severityIcon(f:Finding){return ["high","critical"].includes(f.severity)?<AlertTriangle size={18}/>:<CheckCircle2 size={18}/>}
export default function ReportClient(){
 const params=useSearchParams();const id=params.get("id");const [r,setR]=useState<AnalysisResult|null>(null);const [loading,setLoading]=useState(true);
 useEffect(()=>{(async()=>{if(!id){setLoading(false);return} const local=sessionStorage.getItem(`cv-report:${id}`);if(local){setR(JSON.parse(local));setLoading(false);return} try{const res=await fetch(`/api/report/${id}`);const data=await res.json();if(res.ok)setR(data.result)}finally{setLoading(false)}})()},[id]);
 const isAr=r?.language==="ar";const t=isAr?copy.ar:copy.en; const visible=useMemo(()=>r?.findings.filter(f=>!f.premium).slice(0,6)||[],[r]); const locked=useMemo(()=>r?.findings.filter(f=>f.premium).slice(0,3)||[],[r]);
 if(loading)return <main className="shell"><div className="card">Loading report…</div></main>; if(!r)return <main className="shell"><div className="card"><h2>Report not found</h2><p className="muted">Run a new analysis from the home page.</p></div></main>;
 return <main className={`shell ${isAr?"rtl":""}`}>
  <div className="topbar"><div className="brand">CV Intelligence</div><div className="pill">{new Date(r.createdAt).toLocaleDateString(isAr?"ar-SA":"en-GB")}</div></div>
  <div className="eyebrow">{t.label}</div>
  <section className="card scoreHero"><div className="ring" style={{"--score":r.overallScore} as React.CSSProperties}><div className="ringContent"><strong>{r.overallScore}</strong><span>/ 100</span></div></div><div><div className="pill" style={{display:"inline-block"}}>{r.verdict.replace("_"," ").toUpperCase()}</div><h1 style={{fontSize:"clamp(42px,6vw,74px)",marginTop:18}}>{t.score}</h1><p className="muted" style={{fontSize:18,lineHeight:1.7}}>{r.summary}</p></div></section>
  <section className="grid3"><div className="card metric"><strong>{r.atsReadiness}</strong><span>{t.ats}</span></div><div className="card metric"><strong>{r.cvQuality}</strong><span>{t.quality}</span></div><div className="card metric"><strong>{r.jobMatch??"—"}</strong><span>{t.match}</span></div></section>
  <section className="section"><h2>{t.priority}</h2><p className="sectionLead">{t.prioritySub}</p><div className="findings">{visible.map((f,i)=><div className="finding" key={f.id}><div className="severity">{severityIcon(f)}</div><div><h3>{String(i+1).padStart(2,"0")} · {f.title}</h3><p>{f.description}</p><p style={{marginTop:8,color:"#181914",fontWeight:650}}>{f.recommendation}</p></div><div className="impact">{f.scoreImpact} pts</div></div>)}</div></section>
  {!!locked.length&&<><section className="section"><div className="findings">{locked.map(f=><div className="finding locked" key={f.id}><div className="severity"><LockKeyhole size={18}/></div><div className="lockBody"><h3>{f.title}</h3><p>{f.description}</p><p>{f.recommendation}</p></div></div>)}</div></section><section className="cta"><div><h2>{t.unlock}</h2><p>{t.unlockSub}</p></div><button className="button">{t.button}</button></section></>}
  <section className="section card"><h2>{t.breakdown}</h2><div className="breakdown">{r.breakdown.map(x=><div className="breakRow" key={x.key}><span>{x.label}</span><div className="bar"><span style={{width:`${x.score}%`}}/></div><strong>{x.score}</strong></div>)}</div></section>
  <section className="cta"><div><h2>{t.services}</h2><p>{t.servicesSub}</p></div><a className="button" href="https://www.turkialmalki.com/services" target="_blank">{t.cta} <ArrowUpRight size={15}/></a></section>
  <section className="section card"><h2>{t.meta}</h2><p className="muted">{r.metadata.words} words · ~{r.metadata.pagesEstimate} pages · {r.metadata.detectedSections.join(", ")||"No standard sections detected"}</p></section>
  <div className="footer">Report ID: {r.id} · Engine v0.1 · Scores are explainable readiness indicators, not a claim of a universal employer ATS score.</div>
 </main>
}
