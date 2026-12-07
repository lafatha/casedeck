---
name: casedeck
description: Turn one chapter or section of a document (report, thesis, case study, interview analysis) into a few dense, minimalist, consulting-style PowerPoint slides with core content only, no cover, agenda, intro or thank-you slide. Square boxes, circles as the only rounded shape, gradient header bars, line icons everywhere, web-sourced assets with the background removed, black/white text, one accent colour (red by default), no acronyms. Use when the user types /casedeck or asks for a "packed", "padat", "slide inti" or "kayak deck konsultan" .pptx built from a document section.
---

# casedeck

You build N packed core slides (usually 3-5) as a .pptx from a section of a source document, using the block library in `scripts/casedeck.js`.

## Rules (hard)

### Working files and scope
1. **Never write the user's files into this skill folder.** Specs, downloaded assets, renders, drafts and the final deck go to the session scratchpad, and the final .pptx goes to the user's folder. Never copy source documents, reference decks or their content into the skill. Treat `templates/gallery-spec.js` as read-only: copy parts out. (`get_asset.py` refuses to write here.)
2. **Every slide is a core slide.** No cover, agenda, intro, divider, closing or thank-you slide unless the user explicitly asks.

### Design: packed but minimalist
3. **Packed:**
   - **Text sizes:** body 10-12 pt, notes 9 pt.
   - **Fill the slide:** the content area runs from y 1.58 to y 6.5 in, so leave no big empty bands.
   - **When text overflows:** cut words, never shrink below 9 pt.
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
11. **Never clone, always remix.** Follow the remix rules in `references/layouts.md`, section 5:
    - Choose blocks from the content shape, not from a fixed recipe.
    - Every slide gets a different main block and grid.
    - Use at least three heading styles per deck.
    - Never rebuild a gallery or reference slide as it is.
    - With a reference deck, match its density and feel, not its block sequence. Similar is good, identical is not.

### Assets
12. **Use real assets when they help:**
    - **What to look for:** logos of named brands, products or institutions, or a photo of the subject (a dish, product, place, tool).
    - **Logos the user didn't supply:** for any brand, company, institution or platform named in the source, you may search for its official logo, cut it out and embed it next to the item it belongs to (`picture` or `assetStrip`). Prefer the organisation's own site or press kit, then Wikimedia Commons. Use the logo only to identify the organisation; never restyle, recolour or crop it into something else.
    - **Where to find them:** use WebSearch, Google-style queries such as `"<subject> png transparent"` or `"<brand> logo png"`. Prefer Wikimedia Commons, official brand or press pages, and free-licence sites.
    - **How to process them:** run `scripts/get_asset.py` to download, remove the background and trim.
    - **How to place them:** `picture` or `assetStrip`.
    - **What to skip:** no photos of private people, no watermarked stock images, no assets that misrepresent who made the deck.
    - **Credit:** name only the site the image actually came from in the source line (for example "Gambar: Wikimedia Commons").
    - **Search for images only.** Never search for facts, data or citations.
    - **If nothing good is found:** icons alone are fine.

### Content
13. **Faithful content: you are only the deck maker.**
    - **Quotes:** quote only words that really appear in the source.
    - **Numbers:** no invented figures, rankings or targets.
    - **Your own inferences:** anything you derived (links between items, extra questions) is labelled in the source line.
    - **Sources:** never invent sources and never go looking for new ones. The source line cites only the source document itself: its title, chapter, subsections and table numbers, plus the references that document already lists for that content. Add the asset origin if an image was used.
    - **Missing information:** if the document gives no source for a claim, cite the document section. Don't add outside references, statistics or "supporting" studies.
14. **No acronyms unless the user asks for them.** Spell terms out in the deck's language or rephrase. That includes institution names, programme names and unit abbreviations such as "rb", "jt" and "s.d.". Check with `grep -E '\b[A-Z]{2,}\b'` on the slide text.
15. **Language:** write the slides in the source document's language unless the user says otherwise.

## Workflow

1. **Inputs.** You need three things:
   - **Source:** the source file and the section to use, for example "Bab 4".
   - **Slide count:** default 4.
   - **Accent colour:** default red.
   - Ask only if the section is ambiguous.
   - If a reference .pptx is given, render it with `scripts/render.sh` and look at it before designing.
2. **Read the whole section.** Note its subsections, the key numbers, the exact short quotes, any summary table and any caveats.
3. **Plan, one message per slide.** The order follows the section's own argument; there is no fixed slide order.
   - For each slide, write the title (the conclusion) and the subtitle.
   - Name its content shape, then pick a main block, a grid (`cols`/`rows`/`rowsFixed`) and heading styles from `references/layouts.md`, sections 1-4.
   - Take parts from `templates/gallery-spec.js` (20 different layouts) and mix them.
   - Check the plan against the remix rules (section 5) before writing code.
   - Mark where an asset adds meaning.
4. **Set up the dependencies.** They install into `~/.cache/casedeck`, outside the skill:
   ```bash
   SK=<this skill's directory>
   NP=$("$SK/scripts/setup.sh" | tail -1 | cut -d= -f2)
   ```
5. **Get the assets** (if planned):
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

   - **Check the result:** always look at the PNG. If the cut-out is bad, try another `--mode` or another image.
6. **Write the spec in the scratchpad.** Write it fresh, pulling blocks and grids from the gallery:
   - **Deck:** `cd.createDeck({ title, total, palette })`.
   - **Per slide:** `deck.slide({ section, title, subtitle, source })`, then the blocks, with rects in inches.
   - **Source line:** the only bottom-left text. Cite the document's own sections and references; don't make sources up. The page number is added automatically.
   - For anything the blocks don't cover, use the primitives (`T`, `box`, `hline`, `header`, `ring`, `numSquare`, `icon`, `picture`), still obeying rules 3-10.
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
   - any banned shape (rule 6)
   - anything bottom-left besides the source line
   - em/en dashes or unicode arrows
   - text under 9 pt
   - leftover acronyms
   - cut-out halos

   Fix in the spec, rebuild and re-render until it's clean.
9. **Deliver.** Copy the final .pptx to the user's folder, then tell them:
   - where it is
   - what each slide contains, as a short table
   - which assets you used, and their sources
   - anything you inferred or left out

## Files

| Path | What it is |
|---|---|
| `scripts/casedeck.js` | `createDeck`, 31 blocks, grid helpers (`CONTENT`, `cols`, `rows`, `rowsFixed`), heading styles (`blockHead`) and the primitives. `T()` enforces Arial, a 9 pt minimum, hyphens and "->"; `arrowMark()` draws "|>". Each block's header comment gives its data shape |
| `scripts/get_asset.py` | Downloads an image, removes the background (flood-fill, rembg or macOS Vision) and trims it to a transparent PNG |
| `scripts/lift_subject.swift` | macOS Vision subject-lift helper. `get_asset.py` compiles it into `~/.cache/casedeck/bin` |
| `scripts/setup.sh` | Installs the Node dependencies into `~/.cache/casedeck` and prints `NODE_PATH` |
| `scripts/render.sh` | Renders a .pptx to one PNG per slide |
| `references/layouts.md` | Content shape -> blocks, grid helpers, dials, remix rules, gallery index |
| `templates/gallery-spec.js` | 20-slide parts bin, each slide a different layout, fictional content. Take parts from it, never whole slides |
