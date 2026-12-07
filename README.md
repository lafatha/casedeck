# Casedeck: a consulting-grade slide deck skill for Claude Code

A Claude Code skill that turns a document section, or just a topic, into **dense, minimalist, consulting-style PowerPoint slides**. It asks first, shows a ghost deck for approval, finds real logos and photos, checks its own output, and makes core slides only: no cover, agenda or thank-you slide.

- **Shapes:** square boxes. Circles are the only rounded shape.
- **No slop:** no side stripes on cards, no shadows, no pills.
- **Colour:** gradient header bars, black and white text, and one accent colour (red by default).
- **Icons:** Tabler line icons on every item.
- **Asks first, then shows a ghost deck:** a two-round intake (content basis incl. research mode, deck size quick/standard/full, look system, assets; then notes, data file, appendix, tracker, profile only when relevant). Before building, Claude shows the governing question, the issue tree and every slide title in order, and waits for approval.
- **Story logic is checked:** titles must be conclusions, not topics; every slide answers a branch of the issue tree, and every branch gets a slide.
- **PPTX only, editable:** `nativeChart` makes real PowerPoint charts the client can edit, fed straight from Excel or CSV (`readData`). Speaker notes, footnotes, appendix slides and an optional chapter tracker are built in.
- **Your look when you want it:** `template_extract.py` takes a client template's colours, font and logo; style DNA (`icons`: ring, solid, bare; `fill`: gradient or flat) and saved profiles change the feel. Without a request, the casedeck default applies.
- **Automatic QA and snapshot tests:** `qa.js` checks every built deck (fonts, dashes, acronyms, banned shapes, overflow, overlaps, centring, empty bands, missing logos); `tests/run.sh` renders all blocks and pixel-compares them with a baseline after every library change.
- **Asset cache:** downloaded logos are cached by URL and by brand (`logo_cache.py`), and `references/assets.md` lists the verified places to find logos and product screenshots.
- **220 layout variants, 56 blocks:** `references/variants.md` has 220 slide recipes (V001-V220) grouped by content shape. Each one has weight ranges and "pulls" (flip, re-count, re-head, re-emphasise), so no two slides look the same. Consulting staples are built in: executive summary rows, the "house" framework, heatmaps, stacked columns, bubble and slope charts, maturity stairs, icon grids, venn, milestones, statement slides, governance trees, cycles, value driver trees, marimekko, dumbbell charts, annotated screenshots, pros and cons, four boxes, spectrums, editorial text columns, question grids and zigzag steps.
- **Content varies, not only layout:** `references/content.md` rotates title forms, item patterns, item counts and text length, and the plan checker enforces it.
- **Order from context, never the same twice:** `references/storylines.md` has 14 storyline patterns (proposal, diagnostic, business case, option selection, strategy, status update...) with variants. `scripts/plan_check.js` checks the plan for monotony (weight, direction, emphasis and density must alternate, one breathing slide per four) and rejects an order that repeats an earlier deck.
- **Visual mix rules:** every deck of 5+ slides needs a chart, a real-asset slide, a generated visual and a tile grid, uses no block more than twice and at least four grid families.
- **Centred layouts:** every block centres its content in its grid cell (`vstack`), so no card or box has text stuck to the top with an empty band below.
- **Real assets:** real photos and screenshots (`photoPanel`) plus logo walls (`logoWall`), at least one real image per four slides. `get_asset.py` reads SVG directly and keeps the tile behind white logos.
- **Brand and tool logos, found automatically:** every brand, tool, app or platform named in the deck gets its official logo, placed next to its own item and never used as a deck logo. A logo file path works anywhere an icon name does. Claude searches for logos and other assets on the web without being asked.
- **Generated visuals:** when nothing can be found, Claude draws flowcharts, isometric or 3D stacks and custom diagrams as SVG (`svgAsset`), in the deck's palette or in the style the user asks for.
- **Assets:** backgrounds are removed automatically (flood-fill, rembg or macOS Vision).
- **Text:** Arial, never below 9 pt, no acronyms, no em dashes. Arrows are written `->` or `|>`.
- **Bottom of slide:** only the source line sits bottom-left, and it cites only the source document.

## Install

```bash
git clone https://github.com/lafatha/casedeck ~/.claude/skills/casedeck
~/.claude/skills/casedeck/scripts/setup.sh   # installs Node deps into ~/.cache/casedeck
```

Then in Claude Code:

```
/casedeck path/to/report.md chapter 4, 4 slides
```

## Example

### The prompt

```
/casedeck make a test deck, medical thing, needs illustration
```

### What happens before any slide is built

**1. Intake.** Claude asks four quick questions, each with a recommended answer, and skips anything the prompt already settled:

| Question | Answer given |
|---|---|
| Content basis | Medical topic with illustration (illustrative, no invented figures) |
| Deck size | Standard, about 8 slides |
| Look system | Health blue (`palette: { main: "0B6FB8" }`) |
| Assets | Logos plus real photos and screenshots |

**2. Ghost deck.** `plan_check.js --ghost` prints the governing question, the issue tree and every title in order. Claude shows it and waits for "Approve and build":

```
Question: How can a hospital catch heart-failure deterioration at home before it becomes a readmission?
  [Why patients come back]
   1. Readmissions start with warning signs nobody sees at home
   2. Care thins out after discharge just as risk is highest
  [How home monitoring works]
   3. Four connected devices turn the living room into a daily check-up
   4. Every reading lands in the same record the cardiology team already uses
   5. Give one nurse team ownership of every alert, day and night
  [What it takes to run safely]
   6. Three questions show whether a ward is ready to start
   7. Benefits outweigh the risks only when alert fatigue is managed
   8. Review thresholds every month so the programme stays safe as it grows
plan_check: standard mode, 8 slides, storyline SL09-B, 4 grid families, 5 heading styles, 5 staples
plan ok
```

**3. Assets and QA.** Claude found the Withings, Omron, Apple, Philips and Epic logos and three device photos on Wikimedia Commons without being asked, cached them for later decks, drew the medical figure as an SVG in the palette, and ran `qa.js` (0 errors) before rendering.

### The deck

| | |
|---|---|
| ![Slide 1: generated medical figure with four warning signs](examples/heart-monitoring/slide-1.png) | ![Slide 2: heatmap of care after discharge](examples/heart-monitoring/slide-2.png) |
| **1. The problem:** generated medical illustration with numbered signs, icon list | **2. The gap:** heatmap of care intensity from ward to month two |
| ![Slide 3: device logos and a pulse oximeter photo](examples/heart-monitoring/slide-3.png) | ![Slide 4: hub and spoke around the electronic record](examples/heart-monitoring/slide-4.png) |
| **3. Parts:** logo wall of device brands plus a real photo | **4. Flow:** hub and spoke around the record, Philips mark on its spoke, Epic logo in the foot |
| ![Slide 5: statement with a ward monitor photo](examples/heart-monitoring/slide-5.png) | ![Slide 6: three readiness questions and a verdict strip](examples/heart-monitoring/slide-6.png) |
| **5. Example:** gradient statement with two alert levels, ward monitor photo | **6. Readiness:** question grid with paragraph answers and a go or no-go strip |
| ![Slide 7: gains and risks with a verdict](examples/heart-monitoring/slide-7.png) | ![Slide 8: monthly review cycle and editorial columns](examples/heart-monitoring/slide-8.png) |
| **7. Trade-offs:** pros and cons with a verdict | **8. Tips:** monthly review cycle and two editorial columns |

Every slide has a different main block, the titles alone read as the argument, and each source line says the content is illustrative, not patient or trial data. Speaker notes are on every slide.

### Logos as icons and generated visuals

| | | |
|---|---|---|
| ![V097: score grid with tool logos as row icons](examples/variants/v097-logo-scoregrid.png) | ![V098: hub and spoke with tool logos](examples/variants/v098-logo-hub.png) | ![Generated flowchart and isometric stack](examples/variants/generated-visuals.png) |
| **V097:** score grid, each tool's logo as its row icon | **V098:** hub and spoke, logos on the spokes | **Generated:** flowchart and isometric stack drawn as SVG in the palette |

These three slides are test content for the catalog (logos from Wikimedia Commons).

## Requirements

- **Node.js 18+.** `setup.sh` installs pptxgenjs, react, react-icons, sharp, jszip and xlsx outside the skill folder.
- **Python 3 with Pillow,** for `get_asset.py`. `rembg` is optional.
- **A renderer for visual checks:**
  - Keynote (macOS), or
  - LibreOffice + poppler.
- **macOS 14+** for Vision background removal. Optional.

## Layout

| Path | Purpose |
|---|---|
| `SKILL.md` | Rules and step-by-step workflow Claude follows |
| `references/layouts.md` | Content shape -> blocks, grids, dials, remix rules, gallery index |
| `references/variants.md` | 220 slide recipes (V001-V220) with ranges to pull each one |
| `references/content.md` | Title forms, item patterns, counts and lengths to rotate |
| `references/storylines.md` | 14 storyline patterns picked from the context, with variants and rhythm rules |
| `references/assets.md` | Where to find logos, screenshots and photos, with verified URL patterns |
| `scripts/plan_check.js` | Plan linter: story logic (question, tree, conclusion titles), modes, variety, rhythm, quotas, order versus earlier decks, `--ghost` |
| `scripts/casedeck.js` | `createDeck` (brand, style, tracker), 56 drawn blocks, `nativeChart`, `readData`, `numFmt`, notes, footnotes, profiles, grid helpers, `vstack`, primitives, `svgAsset`, logos as icons |
| `scripts/qa.js` | Automatic QA on a built .pptx |
| `scripts/template_extract.py` | Client template -> brand kit (colours, fonts, logo) |
| `scripts/get_asset.py` | Download (cached) an image, remove its background, trim it, optionally register it under a brand |
| `scripts/logo_cache.py` | Look up logos saved by earlier decks |
| `scripts/lift_subject.swift` | macOS Vision subject-lift helper |
| `scripts/setup.sh` | Dependency installer |
| `scripts/render.sh` | Render a .pptx to PNGs |
| `templates/gallery-spec.js` | 20-slide parts bin, each slide a different layout |
| `templates/deck-spec.js` | Starting spec: one function per slide, `--only` previews |
| `tests/` | Snapshot suite: `run.sh` (build, QA, render, compare), `blocks-spec.js`, `compare.js`, `baseline/` |
| `examples/` | Screenshots used in this README |

Working files (specs, assets, renders, decks) never go inside this folder. The only exception is the README screenshots in `examples/`.
