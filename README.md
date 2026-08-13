# CV Job Intelligence

A bilingual Arabic/English CV intelligence engine for ATS-readiness, CV quality, job-description matching, explainable findings, premium reports, and future local-LLM enrichment.

## What works in this MVP

- PDF, DOCX, TXT and pasted-text intake
- Arabic / English / bilingual detection
- Deterministic ATS-readiness and CV quality scoring
- Contact, structure, impact, readability, keyword and job-fit checks
- Explainable findings with evidence, score impact and priority
- Premium HTML report with locked recommendations
- Supabase schema for reports, findings, payments and human feedback
- Resend email integration hook
- Ollama-compatible local LLM adapter interface (optional; core scoring does not depend on it)

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Architecture

The scoring engine is intentionally isolated in `lib/engine`. It does not call an LLM. LLM enrichment is an optional post-processing layer so API costs can stay near zero and the model can be replaced later.

## Important product note

The score is presented as an explainable **ATS Readiness / CV Quality / Job Match** assessment. It should not be marketed as the exact private score produced by every employer's ATS, because there is no universal ATS score.
