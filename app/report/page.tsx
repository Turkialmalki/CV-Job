import { Suspense } from "react";
import ReportClient from "@/components/ReportClient";
export default function ReportPage(){return <Suspense fallback={<main className="shell"><div className="card">Loading report…</div></main>}><ReportClient/></Suspense>}
