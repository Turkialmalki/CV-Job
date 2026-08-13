import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CV Intelligence — ATS & Job Match Review",
  description: "Explainable bilingual CV scoring for ATS readiness and job fit."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
