import { Resend } from "resend";
import type { AnalysisResult } from "@/lib/engine/types";

export async function sendReportEmail(to: string, result: AnalysisResult) {
  if (!process.env.RESEND_API_KEY) return { sent:false };
  const resend = new Resend(process.env.RESEND_API_KEY);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const ar = result.language === "ar";
  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "CV Review <onboarding@resend.dev>",
    to,
    subject: ar ? `تقرير مراجعة سيرتك الذاتية — ${result.overallScore}/100` : `Your CV review is ready — ${result.overallScore}/100`,
    html: `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:32px;color:#151612"><p style="font-size:12px;text-transform:uppercase;letter-spacing:2px;color:#777">CV Intelligence</p><h1 style="font-size:36px;margin:12px 0">${ar?"تقريرك جاهز":"Your CV report is ready"}</h1><p style="font-size:18px;line-height:1.6;color:#62645e">${result.summary}</p><div style="font-size:56px;font-weight:800;margin:28px 0">${result.overallScore}<span style="font-size:18px;color:#777">/100</span></div><a href="${appUrl}/report?id=${result.id}" style="display:inline-block;padding:14px 18px;background:#151612;color:#fff;text-decoration:none;border-radius:12px;font-weight:700">${ar?"عرض التقرير":"View my report"}</a></div>`
  });
}
