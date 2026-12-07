---
name: casedeck
description: Turn one chapter or section of a document (report, thesis, case study, interview analysis) into a few dense, minimalist, consulting-style PowerPoint slides with core content only, no cover, agenda, intro or thank-you slide. Square boxes, circles as the only rounded shape, gradient header bars, line icons everywhere, the official logo of every brand named (searched on the web without being asked) and other web-sourced assets with the background removed, black/white text, one accent colour (red by default), no acronyms. Use when the user types /casedeck or asks for a "packed", "padat", "slide inti" or "kayak deck konsultan" .pptx built from a document section.
---

# casedeck

You build N packed core slides (usually 3-10) as a .pptx from a section of a source document, using the block library in `scripts/casedeck.js`.

## Rules (hard)

### Working files and scope
1. **Never write the user's files into this skill folder.** Specs, downloaded assets, renders, drafts and the final deck go to the session scratchpad, and the final .pptx goes to the user's folder. Never copy source documents, reference decks or their content into the skill. Treat `templates/gallery-spec.js` as read-only: copy parts out. (`get_asset.py` refuses to write here.) The one exception: README example screenshots under `examples/`, and only when the user asks for them.
2. **Every slide is a core slide.** No cover, agenda, intro, divider, closing or thank-you slide unless the user explicitly asks.

### Design: packed but minimalist
3. **Packed:**
   - **Text sizes:** body 10-12 pt, notes 9 pt.
   - **Fill the slide:** the content area runs from y 1.58 to y 6.5 in, so leave no big empty bands.
   - **When text overflows:** cut words, never shrink below 9 pt.
   - **Centred in its cell:** every item sits in the middle of its grid cell, both ways. A card, tile, quadrant, box or row never has its content stuck to the top with an empty band below. The blocks centre their content (`vstack` inside); when you draw with primitives, stack icon, title and text with `cd.vstack(s, rect, parts)` instead of fixed top offsets. If a cell still looks empty, give it fewer rows, a smaller share of the grid, or one more line of content.
4. **Minimalist:**
   - **Colour:** one accent colour plus its light tint, black and white. Nothing else.
   - **Lines:** thin rules (0.75-1 pt).
   - **Text:** Arial only, a standard font that reads well everywhere. Never decorative or condensed fonts, never all-caps paragraphs.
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
7. **Icons on everything.** Every card, row, list item, KPI, takeaway and caveat gets a Tabler line icon (`react-icons/tb`) that fits its meaning: in a ring for headers and rows, bare and small for bullets. Never use the same icon for two different ideas on one slide.
8. **Top of each slide:** the title (20 pt bold) states the conclusion, the subtitle (16 pt) says the message in one sentence, then a full-width accent rule. Nothing above the title: no kicker, chapter label or logo.
9. **Bottom of each slide:**
   - **Bottom-left holds only the source line.** No footer text, deck title, chapter name or logo.
   - **Bottom-right:** the page number "n / N" only.
   - Both are drawn by `deck.slide()`. Don't put any other element there.
10. **Punctuation:**
    - **Dashes:** never use an em dash or en dash. Always use a plain hyphen "-", including ranges ("Rp20-40 ribu", "4.2.1 - 4.2.4").
    - **Arrows in text:** write "->", never a unicode arrow.
    - **Small arrow markers:** where "->" reads too small (a marker before a cell, between table sides), use "|>" (`arrowMark`).
    - Big block arrows (shapes) are fine in flows.
    - `T()` auto-replaces stray dashes and arrows, but write it right anyway.
11. **Never clone, always remix.** Follow the remix rules in `references/layouts.md`, section 5, and use the 220 recipes in `references/variants.md`:
    - **The order comes from the context.** Pick a storyline from `references/storylines.md` (SL01-SL14) by what the audience must do and whether they already agree, choose its variant (A/B/C), then bend it (cut, merge, move a role). Two decks with different purposes never share an order, and a deck never repeats the order of an earlier deck (`plan_check.js` compares with the history).
    - **No monotony:** alternate weight (text, visual, data), direction (horizontal, vertical, radial, grid), emphasis position and density from slide to slide, and put one breathing slide (`statement`, `heroStat`, `venn`, `photoPanel`, `cycle`) in every four. Never three slides of one weight in a row, never two dense slides in a row.
    - **Content varies too, not only layout** (`references/content.md`): rotate title forms (claim, number, contrast, cause, action, comparison, condition, tension), item patterns (title-line, number-led, action, question, from-to, quote, label-value, paragraph, annotation, micro), item counts (2-7) and text length (micro, line, paragraph). No neighbouring slides with the same title form, or the same pattern with the same count.
    - Choose blocks from the content shape, not from a fixed recipe.
    - Give every slide a recipe ID (V001-V220) and pull it at least two ways (stretch weights, flip, re-count, re-head, re-mark, re-emphasise, swap support). No recipe twice in a deck, no grid family twice in a row.
    - Recipes can be merged across groups when a slide carries two content shapes.
    - Every slide gets a different main block and grid.
    - Use at least three heading styles per deck.
    - Never rebuild a gallery or reference slide as it is.
    - With a reference deck, match its density and feel, not its block sequence. Similar is good, identical is not.
    - **Visual mix (decks of 5 or more slides):** the deck must include at least
      - one data chart (`columnChart`, `barRank`, `barCompare`, `waterfall`, `scoreGrid`) or `stairs`,
      - one slide built around a **real asset** (`photoPanel`, `picture`, or a `logoWall` of real logos; see rule 12),
      - one generated visual (`svgAsset` flowchart, stack or 3D diagram) or a native-shape diagram beyond the stock blocks,
      - one grid of tiles (`iconGrid`, `cardGrid` or `logoWall`).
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

### Content
13. **Faithful content: you are only the deck maker.**
    - **Quotes:** quote only words that really appear in the source.
    - **Numbers:** no invented figures, rankings or targets.
    - **Your own inferences:** anything you derived (links between items, extra questions) is labelled in the source line.
    - **Sources:** never invent sources and never go looking for new ones. The source line cites only the source document itself: its title, chapter, subsections and table numbers, plus the references that document already lists for that content. Add the asset origin if an image was used.
    - **Missing information:** if the document gives no source for a claim, cite the document section. Don't add outside references, statistics or "supporting" studies.
14. **No acronyms unless the user asks for them.** Spell terms out in the deck's language or rephrase. That includes institution names, programme names and unit abbreviations such as "rb", "jt" and "s.d.". Check with `grep -E '\b[A-Z]{2,}\b'` on the slide text.
    - **Exception: brand and product names** keep their official form ("SAP", "IBM", "S/4HANA"), because that is their name. If the brand also has a common long form (Boston Consulting Group), use whichever form the user wrote, or the long form when unsure.
15. **Language:** write the slides in the source document's language unless the user says otherwise.

## Workflow

1. **Intake: ask first, always.** Before any search, file read, plan or code, ask the user with **one** `AskUserQuestion` call (up to 4 questions, each with a recommended first option). Ask only about what the request leaves open, and skip a question the request already answers:
   - **Content basis:** which document and section, or, when no document is given, whether to write illustrative content from general knowledge (no invented figures) or wait for their document.
   - **Slide count:** if not given (default 4).
   - **Accent colour:** if not given (red, navy, green, purple, orange or a hex value).
   - **Assets:** real photos and screenshots plus logos (recommended), logos only, or no images.
   - Add angle or audience (for example "consulting proposal for a client" or "internal training") only if there is a free slot and it changes the content.
   - If the request already answers everything, say in one line which defaults you assume and go on. Never start building on silent assumptions.
   - If a reference .pptx is given, render it with `scripts/render.sh` and look at it before designing.
2. **Read the whole section.** Note its subsections, the key numbers, the exact short quotes, any summary table and any caveats.
3. **Plan, one message per slide.**
   - **Storyline first:** pick the pattern and variant from `references/storylines.md` (section 1 maps context to pattern), bend it to the slide count and the strongest material, and give every slide a role. For a source document, follow its argument, but still pick a variant for the opening and the ending.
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
     Fix every ERROR in the plan (reorder, swap a block, change a grid or emphasis) and run it again until it says `plan ok`. Never write the spec before that.
   - End the plan with a **mix check** table: blocks used (none more than twice), grid families (at least four for 6+ slides), heading styles (at least three), and the rule 11 visual-mix boxes (chart, real asset, generated visual, tile grid). Fix the plan before writing code if a box is empty.
4. **Set up the dependencies.** They install into `~/.cache/casedeck`, outside the skill:
   ```bash
   SK=<this skill's directory>
   NP=$("$SK/scripts/setup.sh" | tail -1 | cut -d= -f2)
   ```
5. **Get the assets** (always, unless no brand or subject needs one; you don't need the user to ask):
   - **Search:** use WebSearch, then open the result and take the **direct image URL**. On Wikimedia, use `https://commons.wikimedia.org/wiki/Special:FilePath/<File_name>?width=1000`.
   - **Process:**
     ```bash
     python3 -I "$SK/scripts/get_asset.py" "<url>" /scratch/assets/<name>.png          # --mode auto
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
   - **Deck:** `cd.createDeck({ title, total, palette })`.
   - **Per slide:** `deck.slide({ section, title, subtitle, source })`, then the blocks, with rects in inches.
   - **Source line:** the only bottom-left text. Cite the document's own sections and references; don't make sources up. The page number is added automatically.
   - For anything the blocks don't cover, use the primitives (`T`, `box`, `hline`, `header`, `ring`, `numSquare`, `icon`, `picture`, `svgAsset`), still obeying rules 3-10.
7. **Build:**
   ```bash
   CASEDECK="$SK" NODE_PATH="$NP" node /scratch/spec.js /scratch/deck.pptx
   ```
   If the `pptx` skill is available, also run its `scripts/office/validate.py`.
8. **Render and look at every slide:**
   ```bash
   "$SK/scripts/render.sh" /scratch/deck.pptx /scratch/img
   ```
   This uses Keynote on macOS and falls back to LibreOffice. Check each image for:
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
9. **Deliver.** Record the deck so the next deck can't repeat its order: `node "$SK/scripts/plan_check.js" /scratch/plan.json --record`. Copy the final .pptx to the user's folder, then tell them:
   - where it is
   - what each slide contains, as a short table
   - which assets you used, and their sources
   - anything you inferred or left out

## Files

| Path | What it is |
|---|---|
| `scripts/casedeck.js` | `createDeck`, 56 blocks (incl. `driverTree`, `marimekko`, `dumbbell`, `annotatedPicture`, `prosCons`, `fourBox`, `spectrum`, `textColumns`, `questionGrid`, `zigzag`, `argumentList`, `house`, `heatmap`, `stackedBars`, `bubbleChart`, `slope`, `stairs`, `iconGrid`, `photoPanel`, `logoWall`, `venn`, `milestones`, `statement`, `orgTree`, `cycle`), `vstack` for centred icon/title/text stacks, `svgAsset` for generated visuals, logo paths accepted as `icon`, grid helpers (`CONTENT`, `cols`, `rows`, `rowsFixed`), heading styles (`blockHead`) and the primitives. `T()` enforces Arial, a 9 pt minimum, hyphens and "->"; `arrowMark()` draws "|>". Each block's header comment gives its data shape |
| `scripts/get_asset.py` | Downloads an image, removes the background (flood-fill, rembg or macOS Vision) and trims it to a transparent PNG |
| `scripts/lift_subject.swift` | macOS Vision subject-lift helper. `get_asset.py` compiles it into `~/.cache/casedeck/bin` |
| `scripts/setup.sh` | Installs the Node dependencies into `~/.cache/casedeck` and prints `NODE_PATH` |
| `scripts/render.sh` | Renders a .pptx to one PNG per slide |
| `references/layouts.md` | Content shape -> blocks, grid helpers, dials, remix rules, gallery index |
| `references/variants.md` | 220 slide recipes (V001-V220) grouped by content shape, with ranges to pull each one; group S covers brands and tools with logos, group T consulting staples and real assets, group U the newer shapes and cross-group mixes, group V new structures with their item pattern |
| `references/content.md` | Content variety: 8 title forms, 10 item patterns, item counts and text lengths, with the plan fields plan_check reads |
| `references/storylines.md` | 14 storyline patterns (SL01-SL14) with variants: the slide order picked from the context, bending rules and the rhythm dials |
| `scripts/plan_check.js` | Lints `plan.json` before building: repeats, rhythm, quotas, storyline, and order versus earlier decks (`--record` adds the deck to `~/.cache/casedeck/history.json`) |
| `templates/gallery-spec.js` | 20-slide parts bin, each slide a different layout, fictional content. Take parts from it, never whole slides |
