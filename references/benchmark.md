# Company KPI and source-evidence slides

Use the user's scope, language, approved topics, companies and output location. Reuse existing research and code when revising. Ask only about a missing decision that changes the work. For a new benchmark, summarize scope and proposed topics briefly; do not re-request approval for an agreed revision. Keep ordinary narrative slides on the normal workflow.

**Default: compact tables with citations, no evidence column.** Keep the research matrix internal. Unless the user explicitly requests source excerpts or screenshots, skip cropping, the excerpt helper and extra evidence pages. A request for links or PDF output is not a screenshot request. If the user says to omit evidence, remove any inherited excerpts on revision.

## Build the evidence matrix first

1. Keep one record per claim: company and entity/site, reporting period, initiative or KPI, result and unit, population, method, explicitly named role and duties, cadence, evidence type, source ID, PDF page and section/table. Preserve exclusions, denominators and time windows. Use the matrix as the plan for repeated comparison pages. No storytelling or layout quotas for these pages.
2. Prioritize the requested peers. In a mining and Big Four comparison, lead with mine operators, then the four firms; use other industries only when in scope. Distinguish the firm's own practice from a survey of clients/workers, industry benchmark, consulting advice and proposed local KPI. Never relabel survey respondents as firm employees. Separate proposed formulas, targets and scores from observed results.
3. Match the user's topic names without implying all firms have that framework. For example: Organization Development, Skill & Certification, Central Outcome, Workforce Model & IR. For further transformations use concrete themes and only approved companies; show the change and the reported measure, not a heading like 'Other pillars'.
4. Use `-` for a missing result, method, PIC or frequency. Do not infer ownership from a reviewer, spokesperson or author, or measurement cadence from a year, meeting, horizon or program duration. Label disclosed reviewers and review schedules as such. If counts refer to different cohorts, keep them separate; do not manufacture a rate or causal lift.
5. When research is requested, retrieve primary publications. Otherwise use supplied evidence only. Never rely on search snippets. Download the actual PDF, verify the response and open it with a PDF parser. Read each relevant passage including footnotes. Record publication year separately from the period covered. If blocked, try an official alternative; flag unresolved gaps and omit unsupported numbers. Do not report an untested URL as working.

## Render compact, consistent comparisons

- Title: `Topic, specific decision`. No numbered pillar prefixes, vertical bars, tracker boxes or bottom-left sources. Use a short substantive subtitle only if useful. Default to white, navy and blue for benchmarks unless a brand or palette was supplied.
- Editable columns: company with official logo and linked `(year, p. N)` beneath it, KPI and result, measurement method, role/PIC and frequency. Combine columns when space is tight, not facts. For transformations substitute initiative, reported figure and what changed. Use familiar requested abbreviations. Keep field definitions in notes. Repeat headers; omit decoration and filler. Prefer 4-6 compact rows or 2-3 rows with excerpts, splitting only for legibility.
- If evidence screenshots are requested, add **Source excerpt** as the rightmost column for every row. Use a real crop, never recreated text. Label with 1-based PDF page and the section/table; note a different printed page separately. Keep enough context to identify units, cohort and period. If evidence spans columns/pages, show separate labeled clips, not a seamless composite. Link both caption and image to the original page. Fit without stretching; inspect at presentation size and zoom. Give a difficult row more space instead of shrinking the text.
- End with `References` only, no subtitle, table, logos or footer. Use alphabetical APA 7 entries with hanging indents: Corporate author. (Year). *Report title in sentence case*. Direct URL. Omit a duplicate publisher; disambiguate same-author/year as a/b consistently. Link the URL online. If offline copies were requested, link the title to the relative report path and verify it from the delivered folder. Keep APA references separate from evidence rows.

## Reproducible clips (only on explicit request)

Use `python3 -m pip install pymupdf` in the working environment if missing. Save a JSON array outside the skill, with one record per excerpt. `file` is relative to the JSON, `page` is the PDF position, `clip` is `[left, top, right, bottom]` in unrotated PDF points from top left. Use `page.search_for()` to locate candidates, then inspect the actual crop. `anchor` is text that must occur inside it. For scans, inspect manually and mark `scan: true` instead. `slide` is the final 1-based output page.

```json
[{"id":"case-01","file":"Reports/report.pdf","url":"https://example.org/report.pdf","page":4,"clip":[45,130,380,225],"anchor":"eligible employees","slide":1}]
```

```sh
python3 "$SK/scripts/evidence.py" rows.json --out clips
NODE_PATH="$NP" node "$SK/scripts/qa.js" deck.pptx --benchmark --references 9,10 --allow KPI,PIC,PDF,HR
python3 "$SK/scripts/evidence.py" rows.json --check-pdf deck.pdf
```

Use the generated PNGs and `index.json` in the spec. Pass `hyperlink: {url: clip.url}` on `s.addImage` with proportional dimensions. The PDF check expects a distinct linked image on the right for each record. Recheck links after export: some exporters strip them. The helper checks local files, not network availability, authorship, claim meaning or visual readability. Verify those separately. Inspect PPTX relationships, render every slide, check crops against the report and fix problems before delivery.

Deliver editable PPTX by default and export PDF when requested. Keep requested scripts, data, reports and variants in the user's project, never the skill repository. Archive obsolete versions only when requested, without overwriting existing files or breaking relative links. End with short file links and material limitations, not a slide-by-slide recap.
