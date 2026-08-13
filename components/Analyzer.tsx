"use client";

import { useState } from "react";
import { FileText, Sparkles, Upload, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Analyzer(){
  const router=useRouter(); const [file,setFile]=useState<File|null>(null); const [text,setText]=useState(""); const [job,setJob]=useState(""); const [language,setLanguage]=useState("auto"); const [loading,setLoading]=useState(false); const [error,setError]=useState("");
  async function analyze(){
    setLoading(true);setError("");
    try{
      const form=new FormData(); if(file)form.append("file",file); form.append("text",text); form.append("jobDescription",job); form.append("language",language);
      const res=await fetch("/api/analyze",{method:"POST",body:form}); const data=await res.json(); if(!res.ok)throw new Error(data.error||"Analysis failed");
      sessionStorage.setItem(`cv-report:${data.result.id}`,JSON.stringify(data.result)); router.push(`/report?id=${data.result.id}`);
    }catch(e){setError(e instanceof Error?e.message:"Analysis failed")}finally{setLoading(false)}
  }
  return <div className="card upload">
    <div className="drop"><input id="cv" type="file" accept=".pdf,.docx,.txt" onChange={e=>setFile(e.target.files?.[0]||null)}/><label htmlFor="cv"><Upload size={25}/><h3>{file?file.name:"Drop or choose your CV"}</h3><div className="muted">PDF, DOCX or TXT · up to 8 MB</div></label></div>
    <div className="field"><label>Or paste CV text</label><textarea placeholder="Paste the CV here if you prefer..." value={text} onChange={e=>setText(e.target.value)}/></div>
    <div className="field"><label>Target job description <span className="muted">(optional, recommended)</span></label><textarea placeholder="Paste the job description to calculate role match..." value={job} onChange={e=>setJob(e.target.value)}/></div>
    <div className="field"><label>Report language</label><select value={language} onChange={e=>setLanguage(e.target.value)}><option value="auto">Auto detect</option><option value="en">English</option><option value="ar">العربية</option></select></div>
    {error&&<div className="error">{error}</div>}
    <button className="button" disabled={loading||(!file&&text.trim().length<80)} onClick={analyze}>{loading?"Analyzing CV...":<>Run intelligence review <ArrowRight size={16}/></>}</button>
    <div className="muted" style={{fontSize:12,display:"flex",gap:8,alignItems:"center"}}><Sparkles size={14}/> Core scoring is deterministic. No paid LLM call is required.</div>
  </div>
}
