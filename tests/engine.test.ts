import { describe,expect,it } from "vitest";
import { analyzeCV } from "@/lib/engine/analyze";

const strong = `
Turki Example\nturki@example.com | +966500000000 | https://linkedin.com/in/turki-example
Professional Summary\nEngineering leader focused on fintech platforms and digital products.
Professional Experience
- Led a team of 12 engineers and delivered 8 digital banking products.
- Improved payment completion by 18% for 500,000+ customers.
- Reduced release time by 35% through CI/CD automation.
Skills\nReact, TypeScript, Node.js, PostgreSQL, Payments, Leadership
Education\nBSc Computer Science
Certifications\nProfessional Scrum Master
`;

describe("CV intelligence engine",()=>{
  it("scores a structured quantified CV higher than a thin CV",()=>{
    const a=analyzeCV({text:strong});
    const b=analyzeCV({text:"John Doe john@example.com Experience Worked at a company. Education Bachelor degree."});
    expect(a.overallScore).toBeGreaterThan(b.overallScore);
    expect(a.metadata.detectedSections).toContain("experience");
  });
  it("detects Arabic CV content",()=>{
    const r=analyzeCV({text:"محمد أحمد\nma@example.com\n+966500000000\nالخبرات العملية\n- قدت فريقاً من 8 مهندسين ورفعت الكفاءة 20%\n- طورت منصة رقمية تخدم 10000 مستخدم\nالمهارات\nجافاسكربت رياكت\nالمؤهلات العلمية\nبكالوريوس علوم الحاسب"});
    expect(r.language).toBe("ar");
  });
  it("produces job match when a JD is supplied",()=>{
    const r=analyzeCV({text:strong,jobDescription:"Senior software engineering lead React TypeScript payments PostgreSQL CI/CD leadership"});
    expect(r.jobMatch).not.toBeNull();
  });
});
