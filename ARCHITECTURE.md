# Architecture

## Scoring pipeline

1. Extract text from PDF/DOCX/TXT.
2. Normalize whitespace and Arabic character variants.
3. Detect Arabic, English, or mixed content.
4. Run deterministic rule families.
5. Produce dimension scores and evidence-backed findings.
6. Optionally calculate job-description keyword coverage.
7. Persist report JSON to Supabase when configured.
8. Render the same JSON into a bilingual HTML report.
9. Optionally enrich wording using a local Ollama model; never let the LLM invent score evidence.

## Rule philosophy

Every rule has a stable ID and a measurable score impact. This allows later calibration using human feedback instead of hiding scoring logic inside a prompt.

Examples:
- `STRUCT-EXP-001`: standard experience section not detected.
- `IMPACT-METRICS-002`: too few quantified achievement bullets.
- `FORMAT-TABLE-001`: likely table-heavy reading order.
- `JOB-MATCH-001`: low overlap with important JD terms.

## Training/data strategy

Do not fine-tune first. Store engine findings plus human accept/reject/edit feedback. Once hundreds of reviewed CVs are available, calibrate weights and ranking against the human dataset. A local model can later learn recommendation style while deterministic evidence remains authoritative.
