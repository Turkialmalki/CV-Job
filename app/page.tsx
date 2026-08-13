import Analyzer from "@/components/Analyzer";
import { ShieldCheck, Languages, ScanSearch } from "lucide-react";

export default function Home(){return <main className="shell">
  <div className="topbar"><div className="brand">CV Intelligence</div><div className="pill">ATS readiness · Job match · عربي + English</div></div>
  <section className="hero"><div><div className="eyebrow">Explainable CV Intelligence</div><h1>Know what is holding your CV back.</h1><p>Analyze ATS readability, achievement strength, structure and job fit without burning money on an LLM for every candidate. Every score is tied to evidence and an actionable recommendation.</p></div><Analyzer/></section>
  <section className="grid3"><div className="card metric"><ShieldCheck/><strong>0–100</strong><span>Explainable ATS readiness score</span></div><div className="card metric"><ScanSearch/><strong>11</strong><span>Scoring dimensions and rule groups</span></div><div className="card metric"><Languages/><strong>AR + EN</strong><span>Arabic, English and mixed CV support</span></div></section>
  <div className="footer">CV Intelligence evaluates readiness and quality; it does not claim to reproduce a private universal employer ATS score.</div>
</main>}
