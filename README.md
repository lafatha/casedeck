# casedeck

A Claude Code skill that turns one chapter or section of a document into a few **dense, minimalist, consulting-style PowerPoint slides**. It makes core slides only: no cover, agenda or thank-you slide.

- **Shapes:** square boxes. Circles are the only rounded shape.
- **No slop:** no side stripes on cards, no shadows, no pills.
- **Colour:** gradient header bars, black and white text, and one accent colour (red by default).
- **Icons:** Tabler line icons on every item.
- **Asks first:** before building, Claude asks one short set of questions (content basis, slide count, accent colour, how many images), and skips anything the request already answers.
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

```
/casedeck 8 slides business transformation through SAP, consulting tone and style, purple accent
```

No source document was given here, so every number is an illustrative estimate for a fictional mid-size manufacturer, and each slide's source line says so. SAP is named, so Claude found its logo on Wikimedia Commons without being asked, removed the background, and placed it next to the SAP S/4HANA items on slides 3 and 6.

| | |
|---|---|
| ![Slide 1: case for change, number band and problem tree](examples/sap-transformation/slide-1.png) | ![Slide 2: value at stake, profit bridge and value levers](examples/sap-transformation/slide-2.png) |
| **1. Case for change:** gradient number band and problem tree | **2. Value at stake:** operating profit bridge and value levers |
| ![Slide 3: today vs target, with the SAP logo](examples/sap-transformation/slide-3.png) | ![Slide 4: three migration paths compared](examples/sap-transformation/slide-4.png) |
| **3. Ambition:** principles strip, today vs target, SAP logo next to its item | **4. Migration paths:** three options across four bands, plus a recommendation |
| ![Slide 5: roadmap over seven quarters](examples/sap-transformation/slide-5.png) | ![Slide 6: clean core architecture and readiness](examples/sap-transformation/slide-6.png) |
| **5. Roadmap:** timeline over seven quarters and the checkpoints between waves | **6. Clean core:** architecture layers, readiness checklist, actions to close gaps |
| ![Slide 7: user groups by impact and readiness](examples/sap-transformation/slide-7.png) | ![Slide 8: value tracking and governance](examples/sap-transformation/slide-8.png) |
| **7. Adoption:** 2x2 of user groups and the change journey | **8. Value tracking:** today vs target bars and governance rhythm |

Each slide uses a different main block and grid, and the deck mixes five heading styles (gradient, tint, line, ink, none).

### Logos as icons and generated visuals

| | | |
|---|---|---|
| ![V097: score grid with tool logos as row icons](examples/variants/v097-logo-scoregrid.png) | ![V098: hub and spoke with tool logos](examples/variants/v098-logo-hub.png) | ![Generated flowchart and isometric stack](examples/variants/generated-visuals.png) |
| **V097:** score grid, each tool's logo as its row icon | **V098:** hub and spoke, logos on the spokes | **Generated:** flowchart and isometric stack drawn as SVG in the palette |

These three slides are test content for the catalog (logos from Wikimedia Commons).

## Requirements

- **Node.js 18+.** `setup.sh` installs pptxgenjs, react, react-icons, sharp and jszip outside the skill folder.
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
| `scripts/plan_check.js` | Plan linter: variety, rhythm, quotas, order versus earlier decks |
| `scripts/casedeck.js` | `createDeck`, 56 blocks, grid helpers, `vstack`, primitives, `svgAsset`, logos as icons |
| `scripts/get_asset.py` | Download an image, remove its background, trim it |
| `scripts/lift_subject.swift` | macOS Vision subject-lift helper |
| `scripts/setup.sh` | Dependency installer |
| `scripts/render.sh` | Render a .pptx to PNGs |
| `templates/gallery-spec.js` | 20-slide parts bin, each slide a different layout |
| `examples/` | Screenshots used in this README |

Working files (specs, assets, renders, decks) never go inside this folder. The only exception is the README screenshots in `examples/`.
