---
name: casedeck
description: Turn a document section or research into dense, minimalist consulting-style PowerPoint slides. Use for /casedeck, "packed", "padat", "slide inti", "kayak deck konsultan", and company KPI benchmark decks (cara ukur, PIC, frekuensi, screenshot bukti sumber). Supports an optional evidence PDF with original report excerpts and APA 7 references. Core content only, real logos, square boxes, gradient headers, line icons and optional 3D assets. One accent colour, red by default.
---

# casedeck

You build packed core slides as a **.pptx** from a section of a source document, or from research or illustrative content when the user agrees, using the block library in `scripts/casedeck.js`. Deck sizes: quick (3-5), standard (6-12) or full (13+, appendix allowed).

## Company benchmarks and source screenshots

**Source screenshots are off by default.** Only include them when the user explicitly asks for evidence excerpts or screenshots. A benchmark, source verification, citations or PDF export alone does not opt in. Do not prompt for this option. Keep checking facts and citing sources either way.

For company KPI comparisons or requests to show a source passage beside each claim, read [the benchmark workflow](references/benchmark.md) first. Apply it to benchmark and reference slides only. Its specific rules replace conflicting defaults below for planning, density, variation, acronyms, citations, assets and delivery. Use an evidence matrix rather than the narrative plan checker for a table-only deck. Keep the usual visual and factual checks. Do not turn a normal case deck into a benchmark just because it mentions a KPI.

## Rules (hard)

### Working files and scope
1. **Never write the user's files into this skill folder.** Specs, downloaded assets, renders, drafts and the final deck go to the session scratchpad, and the final .pptx goes to the user's folder. Never copy source documents, reference decks or their content into the skill. Treat `templates/gallery-spec.js` as read-only: copy parts out. (`get_asset.py` refuses to write here.) The one exception: README example screenshots under `examples/`, and only when the user asks for them.
2. **Every slide is a core slide.** No cover, agenda, intro, divider, closing or thank-you slide unless the user explicitly asks.

### Design: packed but minimalist
3. **Packed (the bar is a winning case-competition or operations-improvement deck, not a keynote):**
   - **Word budget:** a core slide carries **120-250 words** of content (title, subtitle and source line not counted), never under 90. A light slide (rule 11) still carries 60+. `qa.js` counts them. A slide of one logo row, one photo and two short lines is a failed slide, however clean it looks.
   - **Panels, not one block:** split the content area into **3-5 headed panels** (a header bar or `blockHead` + body each): 2x2, one big + two small, three columns over a takeaway strip, table + chart + insight box. One block alone fills the area only when it is a table, matrix or chart with 6+ rows and a takeaway under it.
   - **Two layers per item:** a bold head plus 1-3 lines of evidence (a number, cause, example, owner, time frame or source fact), or 2-4 sub-bullets. A head with a two-word caption under it is a label, not an item.
   - **Pictures carry text:** a logo, photo or 3D asset never fills a card alone. Put it beside 2-4 lines of facts (what it is, its number, why it matters), at most 40% of the card's area.
   - **No loose text:** every piece of text in the content area sits inside a container: a framed `cd.panel`, a box, a tile, a table row or a chart frame. A heading with bullets floating on the white slide, with no frame, grid or divider holding it, is not allowed. Wrap stand-alone blocks (charts, fishbone, persona, waterfall) in a `cd.panel`. `qa.js` fails on loose text.
   - **Bullets are round dots or chevrons** (`cd.bullets(..., { marker: "dot" | "chevron" })`), never squares. Numbers sit in circles (`panel` style `num`, `numSquare` only inside tables).
   - **A so-what in every panel:** a highlighted figure, a bold insight line or a small result box, and a `takeaway` strip under most slides.
   - **Text sizes:** body 9-11 pt, panel heads 11-12 pt, notes 9 pt.
   - **Fill the slide:** the content area runs from y 1.58 to y 6.5 in, so leave no big empty bands and no half-empty cards.
   - **When text overflows:** cut filler words, keep the facts; give the panel a bigger grid share or split it in two. Never shrink below 9 pt.
   - **Centred in its cell:** every item sits in the middle of its grid cell, both ways. A card, tile, quadrant, box or row never has its content stuck to the top with an empty band below. The blocks centre their content (`vstack` inside); when you draw with primitives, stack icon, title and text with `cd.vstack(s, rect, parts)` instead of fixed top offsets. If a cell still looks empty, give it fewer rows, a smaller share of the grid, or one more line of content.
4. **Minimalist:**
   - **Colour:** one accent colour plus its light tint, black and white. Nothing else.
   - **Lines:** thin rules (0.75-1 pt).
   - **Text:** Arial only, a standard font that reads well everywhere. Exception: a client template or brand the user gave (see "Look system") brings its own font. Never decorative or condensed fonts, never all-caps paragraphs.
   - **Text colour:** black on light backgrounds, white on accent or gradient.
   - **Floor:** `T()` enforces a 9 pt minimum.
   - **Gradient:** only on header bars, the verdict strip, KPI or hero bands, and the one highlighted item (column, bar, quadrant, result box).
5. **Shapes:**
   - **The only rounded shape is a full circle** (icon rings). Every box, card, chip and tag is a square-cornered rectangle.
6. **Banned (reads as AI slop):**
   - a coloured stripe or bar on the left edge (or any single edge) of a card, row or box
   - rounded rectangles and pill shapes
   - drop shadows and glows
   - accent underlines below headings
   - decorative blobs and emoji
   - square bullet marks, and text floating with no panel, box, grid or divider around it
   - (the soft shading inside a 3D asset from the library is fine: rule 12c; never add shadows to shapes)
7. **Icons on everything.** Every card, row, list item, KPI, takeaway and caveat gets an icon that fits its meaning. Two kinds, mixed on purpose:
   - **3D assets** (`icon: "3d:<name>"`, rule 12c) for the items a reader should notice first: the takeaway strip, persona, image cards, row heads in a summary, fishbone bones, journey faces. A 3D asset stands without a ring.
   - **Tabler line icons** (`react-icons/tb`) for small marks: bullets, table cells, dense lists, in a ring for headers and rows.
   Never use the same icon for two different ideas on one slide.
8. **Top of each slide:** the title (20 pt bold) states the conclusion, the subtitle (16 pt) says the message in one sentence, then a full-width accent rule. Nothing above the title: no kicker, chapter label or logo. Exception: in long decks the user may want a **chapter tracker** (small chips top-right, `createDeck({ tracker })` plus `slide({ chapter })`); offer it in intake round 2, never add it unasked.
9. **Bottom of each slide:**
   - **Bottom-left holds only the source line.** No footer text, deck title, chapter name or logo. Footnotes (`slide({ footnotes })`, marked in text with `cd.sup(1)`) join the source line.
   - **Bottom-right:** the page number "n / N" only.
   - Both are drawn by `deck.slide()`. Don't put any other element there.
10. **Punctuation:**
    - **Dashes:** never use an em dash or en dash. Always use a plain hyphen "-", including ranges ("Rp20-40 ribu", "4.2.1 - 4.2.4").
    - **Arrows in text:** write "->", never a unicode arrow.
    - **Small arrow markers:** where "->" reads too small (a marker before a cell, between table sides), use "|>" (`arrowMark`).
    - Big block arrows (shapes) are fine in flows.
    - `T()` auto-replaces stray dashes and arrows, but write it right anyway.
11. **Never clone, always remix.** Follow the remix rules in `references/layouts.md`, section 5, and use the 320 recipes in `references/variants.md`:
    - **The order comes from the context.** Pick a storyline from `references/storylines.md` (SL01-SL14) by what the audience must do and whether they already agree, choose its variant (A/B/C), then bend it (cut, merge, move a role). Two decks with different purposes never share an order, and a deck never repeats the order of an earlier deck (`plan_check.js` compares with the history).
    - **No monotony:** alternate weight (text, visual, data), direction (horizontal, vertical, radial, grid), emphasis position and density from slide to slide, and change the panel layout from slide to slide. **Dense is the default:** at most one light slide (`statement`, `heroStat`, `venn`, `photoPanel`, `cycle` as the main block) in every five, never two in a row, and even that one has a support panel with facts. Never three slides of one weight in a row.
    - **Content varies too, not only layout** (`references/content.md`): rotate title forms (claim, number, contrast, cause, action, comparison, condition, tension), item patterns (title-line, number-led, action, question, from-to, quote, label-value, paragraph, annotation, micro), item counts (2-7) and text length (micro, line, paragraph). No neighbouring slides with the same title form, or the same pattern with the same count.
    - Choose blocks from the content shape, not from a fixed recipe.
    - Give every slide a recipe ID (V001-V320) and pull it at least two ways (stretch weights, flip, re-count, re-head, re-mark, re-emphasise, swap support). No recipe twice in a deck, no grid family twice in a row.
    - Recipes can be merged across groups when a slide carries two content shapes.
    - Every slide gets a different main block and grid.
    - Use at least three heading styles per deck.
    - Never rebuild a gallery or reference slide as it is.
    - With a reference deck, match its density and feel, not its block sequence. Similar is good, identical is not.
    - **Visual mix (decks of 5 or more slides):** the deck must include at least
      - one data chart (`columnChart`, `barRank`, `barCompare`, `waterfall`, `scoreGrid`) or `stairs`,
      - one slide built around a **real asset** (`photoPanel`, `picture`, or a `logoWall` of real logos; see rule 12),
      - one generated visual (`svgAsset` flowchart, stack or 3D diagram) or a native-shape diagram beyond the stock blocks,
      - one grid of tiles (`iconGrid`, `cardGrid`, `imageCards` or `logoWall`),
      - 3D assets from the library on at least half of the slides, and one picture-led slide (`imageCards`, `persona`, or an isometric scene with `picture`).
    - **Case and process structures (group W):** decks that argue a case or diagnose a process lean on them: `scqa` as the executive summary, `persona`, `checkMatrix`, `fishbone` + `pareto`, `controlChart` + `formulaCard`, `journey`, `riskMatrix`, `marketSize`, `acronym`, `currentFuture`, `imageCards`. End dense slides with a `takeaway` strip (dashed accent box, 3D icon, one bold sentence), but not more than every other slide.
    - **Ideas first, numbers last (case-competition order):** the deck argues a strategy, not a spreadsheet. Winning case decks run: executive summary -> background or industry -> problem framing (issue tree, SCQA, root cause) -> analysis (customer, persona, competitor, internal) -> a named strategy (letter framework or pillars) -> one slide per initiative (what, how, who, benefit) -> implementation roadmap -> financial projection -> risks -> conclusion. Financial-engine slides come **after** the ideas and take at most about a quarter of the core slides (1 in a 6-slide deck, 2-3 in 10-12); the executive summary quotes their headline numbers.
    - **Financial engine (group X):** any deck that proposes an investment, a new business, a product launch or an improvement with a cost carries a financial chapter: market sizing (`marketSize`), unit economics (`unitEconomics`), profit and loss (`plTable`), cash flow and payback (`cashflowChart`), feasibility with formulas (`feasibility`: net present value, internal rate of return, discounted payback, profitability index), scenarios with an expected value (`scenarios`), sensitivity (`tornado`) and break-even (`breakEven`). Process-improvement decks add `formulaCard` with `cd.sixSigma(...).card` and `cd.capability(...).card`. Rules:
      - **Compute, never type.** Build one assumptions object for the deck, run `cd.finModel(a)` once, and read every number on every slide (titles included) from it, `cd.flex(a, change)` for cases and sensitivities. A number typed by hand into a financial slide is a bug.
      - **Show the formula and the numbers put in**, the way a case deck does ("NPV = Σ CFt ÷ (1 + r)^t - I0 ; r = 14%, I0 = 1.800"). The blocks print them; `formulaCard` takes the computed steps.
      - **Assumptions are visible and sourced.** The first slide that uses a driver shows it in an `assumptions` panel with its basis: the source document, a cited figure, or "asumsi" when it is the deck's own estimate. Never present an estimate as a fact.
      - **Claims follow the model.** Takeaways and titles that interpret results ("the biggest driver is...", "still positive in the downside") are written from the computed values (`tornado()` returns the ranking, `scenarios()` the expected value), never guessed. Re-read them after changing an assumption.
      - **Sanity bounds:** margins within the industry's range, growth that the market size can hold (obtainable share under ~10% of serviceable unless the source says more), cost of capital 10-18% for Indonesian small and mid-sized projects unless the source gives one, tax 22% (Indonesian corporate rate) unless stated. Say which rate you used.
      - Standard metric names (NPV, IRR, WACC, EBITDA, EBIT, ROI, LTV, CAC, DPMO) are allowed as written, with the full name in the tile head or formula once (rule 14 exception; `qa.js` knows them).
    - **Dense case panels (group Y):** build most slides from 3-5 `cd.panel`s (bar, tint, or num for the numbered "1 ... 2 ...which results in ..." chain), each with `cd.bullets` of bold lead + evidence, a block, and a so-what.
    - **Read like a strategy-firm deck, not a template:** for decks of 6 or more slides, use at least two consulting staples from group T (`argumentList` executive summary, `house`, `heatmap`, `stackedBars`, `bubbleChart`, `slope`, `stairs`). Lead with the answer: when the deck argues a case, slide 1 is usually an `argumentList` executive summary or a verdict.
    - **No block more than twice in a deck, as main or support.** Count them in the plan. Support blocks rotate too: `statusTable`, `callout`, `noteTiles` and `iconList` are the usual repeats, so watch them.
    - **At least four different grid families** across a deck of 6 or more (cols, rows, band/rest, rest/foot, thirds, 2x2, L-shape).

### Assets
12. **Brands and tools always get their logo. Search for assets yourself, without being asked.** A deck that names a brand or tool without its logo is not finished.
    - **Brand -> logo (mandatory):** whenever a slide names a brand, company, product, software tool, app, platform, programming language, framework or institution (in the source, in the user's request or in your own text), find its official logo and show it on that slide next to the item it belongs to. Don't wait for the user to ask or to supply files: searching is part of the job.
    - **Two files per brand when the logo is wide:** a square mark (symbol only) for icon slots, and the full logo (mark + wordmark) for `logoWall`, `assetStrip` and `picture`. A wordmark in a ring renders tiny; the build prints a warning when that happens.
    - **Logo as icon:** pass the logo PNG path as the item's `icon` (for example `icon: "/scratch/assets/sap.png"`). `ring()` and `icon()` then draw the logo instead of a Tabler icon, so it works in every block that takes `icon`: rows, cards, spokes, tables, score grids, timelines. Use `assetStrip` for a row of logos and `picture` for a single larger one.
    - **Proactive search:** in the plan (workflow step 3), list every brand named in the deck and every subject a photo would explain, then search for all of them in step 5 before writing the spec. Skip the search only if the user says "no images".
    - **Logo, not branding:** the logo only identifies the organisation next to its item. Never restyle, recolour or crop it into something else, never use it as a deck logo, header or watermark, and never place it so the deck looks made by that organisation (rule 9 keeps the corners free anyway).
    - **Where logos come from, in order:** the organisation's own site or press kit; Wikimedia Commons (`Special:FilePath/<File>`; English Wikipedia's infobox file is often there); then logo sites with direct SVG/PNG files (logotyp.us `/file/<brand>.svg`, Simple Icons `https://cdn.simpleicons.org/<slug>`, companieslogo.com, brandfetch). Official pages often block scripts (Cloudflare, 401): move on to the next source at once. SVG works directly, because `get_asset.py` converts it. Prefer the full logo (mark plus wordmark) over a bare symbol.
    - **Logo coverage:** every slide that names a brand shows that logo on the same slide. A deck about a tool, vendor or company also gets one `logoWall` or `assetStrip` slide with the wider ecosystem the content really mentions (integrations, partners, competitors, systems it replaces). Name concrete products where the content allows it (for example "SAP S/4HANA" rather than "the enterprise resource planning system"), and give each one its logo. Never add a brand just to have a logo, and never claim a partnership that the source or the user didn't state.
    - **Real assets are part of the job, not optional.** Logos alone are not enough. For every deck of 4 or more slides, find at least one real image per 4 slides that shows the subject: a product screenshot or interface image (official press kit, product page or Wikimedia), a photo of the product, place, process or object, or an official diagram. Place it with `photoPanel` (frame, caption, points) or `picture`. Use `--mode keep` for screenshots and photos that should stay rectangular. If nothing usable turns up after three queries, say so when you deliver, and replace it with a generated visual (rule 12b). Never silently ship a deck with no real asset.
    - **Where to find them:** use WebSearch, Google-style queries such as `"<subject> png transparent"` or `"<brand> logo png"`. Prefer Wikimedia Commons, official brand or press pages, and free-licence sites.
    - **How to process them:** run `scripts/get_asset.py` to download, remove the background and trim.
    - **How to place them:** as the item's `icon`, or with `picture` or `assetStrip`.
    - **What to skip:** no photos of private people, no watermarked stock images, no assets that misrepresent who made the deck.
    - **Credit:** name only the site the image actually came from in the source line (for example "Gambar: Wikimedia Commons").
    - **Search for images only.** Never search for facts, data or citations.
    - **If nothing good is found:** try at least two queries or sources per brand. If there is still no clean logo, use icons alone and say which logo was missing when you deliver.

12b. **Generate an asset when none exists, in the deck's style.** If a slide needs a visual that can't be found, such as a flowchart, process map, architecture stack, isometric or 3D illustration or a custom diagram, draw it yourself:
    - **Native shapes first** (`box`, block arrows, `hline`, `ring`) when the diagram is simple: it stays editable in PowerPoint.
    - **Otherwise write an SVG and place it with `svgAsset(s, rect, svg)`.** Flowcharts, isometric or 3D stacks and anything with angles go this way.
    - **Style:** palette colours only (`cd.palette()`: main, light, deep, tint, plus black and white), Arial text that is at least 9 pt after scaling, square corners, thin strokes, no filters, shadows, glows or blur. 3D depth comes only from flat faces in tint, main and deep, never from shading or gradients beyond the palette.
    - **If the user asks for another look** (a colour, a 3D style, a hand-drawn feel), follow the user's request for that asset and keep the rest of the deck in style.
    - **Credit:** write "visual generated for this deck" in the source line. Never present a generated image as a photo or as real data.

12c. **3D asset library: use it on every deck.** casedeck ships a manifest of generated 3D clay icons, cartoon characters and isometric scenes (`references/assets3d.json`, details in `references/assets.md` section 6). They give the deck the picture-rich feel of strong case decks while the layout stays casedeck's.
    - **Plan them:** in the plan, write the asset names per slide (`assets: ["3d:persona-...", "3d:iso-warehouse"]`), chosen by the tags in the manifest.
    - **Missing file:** the build names the command. Render with `scripts/gen_assets3d.py --only <names> --budget <neurons>`, only after checking today's Workers AI use, and never past the free daily allowance. If rendering is not possible, use a Tabler icon and say which asset was missing.
    - **Never** use a 3D asset as a photo of a real product, place or person, or in place of a brand's logo.

### Content
13. **Faithful content: you are only the deck maker.**
    - **Quotes:** quote only words that really appear in the source.
    - **Numbers:** no invented figures, rankings or targets.
    - **Your own inferences:** anything you derived (links between items, extra questions) is labelled in the source line.
    - **Sources:** never invent sources and never go looking for new ones. The source line cites only the source document itself: its title, chapter, subsections and table numbers, plus the references that document already lists for that content. Add the asset origin if an image was used.
    - **Missing information:** if the document gives no source for a claim, cite the document section. Don't add outside references, statistics or "supporting" studies.
    - **Research mode (only when the user chose it in intake):** you may search the web for facts and numbers. Then every number gets a footnote with its real source (publisher, title, year, URL domain), estimates are labelled "estimate" with the method in the footnote, and nothing is presented as client data. Without that consent, rule 13 stays strict: images only, no fact search.
    - **Data files:** when the user gives a spreadsheet or CSV, read the numbers with `cd.readData(file, { sheet })` and chart them from the file; never retype them by hand. Format all numbers one way with `cd.numFmt` (deck language decides "1.234,5" or "1,234.5").
14. **No acronyms unless the user asks for them.** Spell terms out in the deck's language or rephrase. That includes institution names, programme names and unit abbreviations such as "rb", "jt" and "s.d.". Check with `grep -E '\b[A-Z]{2,}\b'` on the slide text.
    - **Exception: brand and product names** keep their official form ("SAP", "IBM", "S/4HANA"), because that is their name. If the brand also has a common long form (Boston Consulting Group), use whichever form the user wrote, or the long form when unsure.
15. **Language:** write the slides in the source document's language unless the user says otherwise.

## Look system and style DNA

The default casedeck look (Arial, one accent colour, gradient bars, ring icons) applies unless the user asks for something else in intake. Change it only on request:

| User wants | Do |
|---|---|
| Their client template or a reference deck's colours, font and logo | `python3 -I "$SK/scripts/template_extract.py" <file.potx/.pptx> /scratch/brand`, then `createDeck({ brand: require("/scratch/brand/brand.json") })`. Say plainly that casedeck applies the template's colours, font and logo but keeps its own layouts: it does not copy their master slides |
| Brand colours only | `palette: { main: "<hex>" }`; light, deep and tint are derived |
| A different feel | `style: { icons: "ring" \| "solid" \| "bare", fill: "grad" \| "flat", font }` |
| To reuse a look later | `cd.saveProfile(name, { palette, style, brand })` only when they ask to save it; next time `createDeck({ ...cd.loadProfile(name) })`. List saved profiles with `cd.listProfiles()` and offer them in intake |

Output is always a .pptx. When the client may edit numbers, use `cd.nativeChart` (a real PowerPoint chart with "Edit data"); the drawn chart blocks stay for designed visuals. Keynote renders native charts blank, so check those slides by their QA and XML, or open the deck in PowerPoint.

## Workflow

1. **Intake: ask first, always, in a friendly way.** Before any search, file read, plan or code, ask with `AskUserQuestion`. Each question gets a recommended first option and a one-line reason, so answering takes a few clicks. Skip any question the request already answers; if everything is answered, say in one line which defaults you assume and go on. Never start on silent assumptions.
   - **Round 1 (one call, up to 4 questions):**
     - **Content basis:** their document and section / illustrative content from general knowledge (no invented figures) / **research mode** (you search the web for facts and footnote every source, rule 13).
     - **Deck size:** quick (3-5 slides) / standard (about 10) / full (20+, with appendix).
     - **Look system:** casedeck default with an accent colour / their client template or reference deck (they give the .potx/.pptx) / their brand colours / a saved profile (list `cd.listProfiles()` if any).
     - **Assets:** logos plus real photos and screenshots (recommended) / logos only / no images.
   - **Round 2 (one call, only questions that matter for this deck, skip the round if none do):**
     - Speaker notes for the presenter (yes / no).
     - A data file (Excel or CSV) for the charts.
     - Appendix slides (full decks) and a chapter tracker (decks of 10+).
     - Save this look as a profile for next time.
     - Audience or angle, when it changes the content (board, client proposal, internal training).
   - If a reference .pptx is given, render it with `scripts/render.sh` and look at it before designing.
2. **Read the whole section.** Note its subsections, the key numbers, the exact short quotes, any summary table and any caveats.
3. **Plan, one message per slide.**
   - **Problem structure first:** write the governing question the deck answers and an issue or hypothesis tree of 2-4 branches (references/storylines.md section 0). Every core slide sits on one branch and every branch gets a slide.
   - **Titles are conclusions:** each title is a full claim a reader can agree or disagree with ("Off-contract buying leaks 4% of spend"), never a topic ("Spend analysis"). Read the titles alone in order: they must tell the whole argument.
   - **Storyline:** pick the pattern and variant from `references/storylines.md` (section 1 maps context to pattern), bend it to the slide count and the strongest material, and give every slide a role. For a source document, follow its argument, but still pick a variant for the opening and the ending.
   - For each slide, write the title (the conclusion) and the subtitle.
   - Name its content shape, then shortlist recipes from that group in `references/variants.md` and pick one. Write the plan line `slide n -> V0xx, pulled: <two or more pulls>, brands: <list> -> logos`.
   - Grids, block dials and heading styles are explained in `references/layouts.md`, sections 1-4.
   - Take parts from `templates/gallery-spec.js` (20 different layouts) and mix them.
   - Check the plan against the remix rules (section 5) before writing code.
   - List every brand and tool named on each slide (each one needs its logo, rule 12), mark where a photo adds meaning, and mark where a generated visual (flowchart, 3D, diagram) is needed (rule 12b).
   - **Write the plan as `/scratch/plan.json`** (format at the top of `scripts/plan_check.js`: storyline, then per slide role, recipe, main, support, grid, heads, weight, direction, emphasis, density, assets, titleForm, pattern, items, length) and run:
     ```bash
     node "$SK/scripts/plan_check.js" /scratch/plan.json
     ```
     Fix every ERROR in the plan (reorder, swap a block, change a grid or emphasis, rewrite a topic title) and run it again until it says `plan ok`. Never write the spec before that. Add `"mode"`, `"question"`, `"tree"`, and per slide `"title"`, `"branch"`, `"appendix"`.
   - **Ghost deck approval:** run `plan_check.js plan.json --ghost`, show the user the printed question, branches and titles, and ask with `AskUserQuestion`: **Approve and build** (recommended) / **Change the order** / **Change the angle or a title**. Rework and ask again until approved. Skip this only in quick mode when the user said to just build.
   - End the plan with a **mix check** table: blocks used (none more than twice), grid families (at least four for 6+ slides), heading styles (at least three), and the rule 11 visual-mix boxes (chart, real asset, generated visual, tile grid). Fix the plan before writing code if a box is empty.
4. **Set up the dependencies.** They install into `~/.cache/casedeck`, outside the skill:
   ```bash
   SK=<this skill's directory>
   NP=$("$SK/scripts/setup.sh" | tail -1 | cut -d= -f2)
   ```
   `setup.sh` also reports how many 3D assets are rendered in `~/.cache/casedeck/assets3d`.
5. **Get the assets** (always, unless no brand or subject needs one; you don't need the user to ask):
   - **Cache first:** `python3 -I "$SK/scripts/logo_cache.py" get "<brand>"`. Sources and verified URL patterns are in `references/assets.md`; never invent a URL.
   - **Search:** use WebSearch, then open the result and take the **direct image URL**. On Wikimedia, use `https://commons.wikimedia.org/wiki/Special:FilePath/<File_name>?width=1000`.
   - **Process:**
     ```bash
     python3 -I "$SK/scripts/get_asset.py" "<url>" /scratch/assets/<name>.png --brand "<Brand>" --kind logo   # --mode auto
     ```
   - **Which mode runs:**

     | Mode | When it is used | What it does |
     |---|---|---|
     | `auto` (default) | always, unless you pick another | Uses `flat` for a uniform border (logos, products on white) and `photo` for anything else |
     | `flat` | plain or uniform background | Flood-fill from the border |
     | `photo` | busy background | Subject cut-out: `rembg` if installed, otherwise macOS Vision subject lift |
     | `keep` | asset already clean | Download, convert and trim only |

   - **Check the result:** always look at the PNG. If the cut-out is bad, try another `--mode` or another image. A white logo on a coloured tile keeps its tile automatically; if a logo still comes out invisible or as a bare symbol, look for the full colour version.
6. **Write the spec in the scratchpad.** Write it fresh, pulling blocks and grids from the gallery:
   - **Start from `templates/deck-spec.js`** (copy it): one entry per slide in `SLIDES`, so one slide can be changed and previewed alone with `--only 3,5`.
   - **Deck:** `cd.createDeck({ title, total, palette })`, plus `brand`, `style` or `tracker` only when intake asked for them.
   - **Per slide:** `deck.slide({ section, title, subtitle, source, notes, footnotes, chapter, appendix })`, then the blocks, with rects in inches. `notes` only when the user wanted speaker notes.
   - **Source line:** the only bottom-left text. Cite the document's own sections and references; don't make sources up. The page number is added automatically.
   - For anything the blocks don't cover, use the primitives (`T`, `box`, `hline`, `header`, `ring`, `numSquare`, `icon`, `picture`, `svgAsset`), still obeying rules 3-10.
7. **Build:**
   ```bash
   CASEDECK="$SK" NODE_PATH="$NP" node /scratch/spec.js /scratch/deck.pptx
   ```
   If the `pptx` skill is available, also run its `scripts/office/validate.py`. Then run the automatic QA and fix every ERROR before rendering:
   ```bash
   NODE_PATH="$NP" node "$SK/scripts/qa.js" /scratch/deck.pptx --brands "<every brand on the plan>" --allow "<official all-caps brand names>"
   ```
   It checks text under 9 pt, dashes and arrows, acronyms, banned shapes and shadows, shapes off the slide, extra bottom text, likely overflow, overlapping text, content stuck high in a box, empty bands and brands without a logo. Treat its warnings as places to look hard in the render.
8. **Render and look at every slide:**
   ```bash
   "$SK/scripts/render.sh" /scratch/deck.pptx /scratch/img
   ```
   This uses Keynote on macOS, PowerPoint on Windows (`render_win.ps1`), and falls back to LibreOffice. Check each image for:
   - text wrapping into an icon or the next line
   - overlaps
   - text touching borders or arrows
   - columns that don't line up
   - big empty areas
   - items without icons
   - content stuck to the top of a card, tile, box or quadrant with an empty band below (rule 3, "Centred in its cell")
   - a deck with no real image, or with fewer logos than brands named (rule 12)
   - a brand or tool named without its logo (grep the slide text for every brand on your plan list)
   - generated visuals off-palette, with shadows, or with text under 9 pt
   - any banned shape (rule 6)
   - anything bottom-left besides the source line
   - em/en dashes or unicode arrows
   - text under 9 pt
   - leftover acronyms
   - cut-out halos

   Fix in the spec, rebuild and re-render until it's clean.
9. **Deliver** the .pptx only by default. For a narrative plan record the deck so the next deck can't repeat its order: `node "$SK/scripts/plan_check.js" /scratch/plan.json --record`. Copy the final .pptx to the user's folder, then tell them:
   - where it is
   - what each slide contains, as a short table
   - which assets you used, and their sources
   - anything you inferred or left out

## Files

| Path | What it is |
|---|---|
| `scripts/casedeck.js` | `createDeck` (palette, `brand`, `style`, `tracker`; slides take `notes`, `footnotes`, `chapter`, `appendix`), `nativeChart` (editable PowerPoint charts), `readData` (Excel/CSV), `numFmt`, `sup`, style profiles (`saveProfile`, `loadProfile`, `listProfiles`), 56 drawn blocks (incl. `driverTree`, `marimekko`, `dumbbell`, `annotatedPicture`, `prosCons`, `fourBox`, `spectrum`, `textColumns`, `questionGrid`, `zigzag`, `argumentList`, `house`, `heatmap`, `stackedBars`, `bubbleChart`, `slope`, `stairs`, `iconGrid`, `photoPanel`, `logoWall`, `venn`, `milestones`, `statement`, `orgTree`, `cycle`), `vstack` for centred icon/title/text stacks, `svgAsset` for generated visuals, logo paths accepted as `icon`, grid helpers (`CONTENT`, `cols`, `rows`, `rowsFixed`), heading styles (`blockHead`) and the primitives. `T()` enforces Arial, a 9 pt minimum, hyphens and "->"; `arrowMark()` draws "|>". Each block's header comment gives its data shape |
| `scripts/casedeck.js` v7 blocks | `scqa`, `persona`, `checkMatrix`, `fishbone`, `pareto`, `controlChart`, `formulaCard`, `journey`, `riskMatrix`, `marketSize`, `acronym`, `currentFuture`, `imageCards`, `takeaway`; `asset3d(name, size)` and `icon: "3d:<name>"` |
| `references/assets3d.json` | The 3D asset manifest: name, style (icon, person, iso), subject, tags |
| `scripts/gen_assets3d.py` | Renders the manifest with Cloudflare Workers AI into `~/.cache/casedeck/assets3d/{512,256,128}`, removes the white, trims; `--only`, `--budget`, `--sheet` |
| `scripts/render_win.ps1` | Windows renderer used by `render.sh` (PowerPoint export) |
| `tests/v7-spec.js` | Test deck for the v7 blocks and 3D assets (fictional content) |
| `scripts/casedeck.js` v8 | Financial engine: `finModel(a)` (profit and loss, free cash flow, discounted and cumulative flows, NPV, IRR, payback, discounted payback, ROI, PI), `flex(a, change)`, `fmtN` (brackets for negatives), `sixSigma`, `capability`; blocks `plTable`, `cashflowChart`, `feasibility`, `scenarios`, `tornado`, `unitEconomics`, `breakEven`, `assumptions`; dense-slide helpers `panel` (bar, tint, num) and `bullets` |
| `tests/v8-spec.js` | Dense financial test deck: one fictional case end to end, every number computed |
| `scripts/get_asset.py` | Downloads an image (cached by URL), removes the background (flood-fill, rembg or macOS Vision) and trims it to a transparent PNG; `--brand` keeps it in the logo cache |
| `scripts/lift_subject.swift` | macOS Vision subject-lift helper. `get_asset.py` compiles it into `~/.cache/casedeck/bin` |
| `scripts/setup.sh` | Installs the Node dependencies into `~/.cache/casedeck` and prints `NODE_PATH` |
| `scripts/render.sh` | Renders a .pptx to one PNG per slide |
| `references/layouts.md` | Content shape -> blocks, grid helpers, dials, remix rules, gallery index |
| `references/variants.md` | 250 slide recipes (V001-V250) grouped by content shape, with ranges to pull each one; group S covers brands and tools with logos, group T consulting staples and real assets, group U the newer shapes and cross-group mixes, group V new structures with their item pattern, group W case and process structures with pictures, group X the financial engine, group Y dense case panels |
| `references/content.md` | Content variety: 8 title forms, 10 item patterns, item counts and text lengths, with the plan fields plan_check reads |
| `references/storylines.md` | 14 storyline patterns (SL01-SL14) with variants: the slide order picked from the context, bending rules and the rhythm dials |
| `scripts/plan_check.js` | Lints `plan.json` before building: repeats, rhythm, quotas, storyline, and order versus earlier decks (`--record` adds the deck to `~/.cache/casedeck/history.json`) |
| `scripts/qa.js` | Automatic checks on the built .pptx (fonts, punctuation, acronyms, shapes, bounds, overflow, overlaps, centring, empty bands, logos per brand) |
| `scripts/template_extract.py` | Client template or reference deck -> `brand.json` (theme colours, fonts, master logo) for `createDeck({ brand })` |
| `scripts/logo_cache.py` | Looks up logos and assets saved by earlier decks (`get_asset.py --brand NAME --kind logo\|mark\|photo\|screenshot`) |
| `references/assets.md` | Where to find logos, product screenshots and photos, in order, with verified URL patterns |
| `templates/gallery-spec.js` | 20-slide parts bin, each slide a different layout, fictional content. Take parts from it, never whole slides |
| `templates/deck-spec.js` | Starting spec: one function per slide, `--only` previews, `--profile` and `--brand` |
| `tests/run.sh` | Snapshot tests: builds the gallery and `tests/blocks-spec.js`, runs QA, renders and pixel-compares with `tests/baseline/` (`--update` to accept). Run after every change to `casedeck.js` |
