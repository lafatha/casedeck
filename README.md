# casedeck

A Claude Code skill that turns one chapter or section of a document into a few **dense, minimalist, consulting-style PowerPoint slides**. It makes core slides only: no cover, agenda or thank-you slide.

- **Shapes:** square boxes. Circles are the only rounded shape.
- **No slop:** no side stripes on cards, no shadows, no pills.
- **Colour:** gradient header bars, black and white text, and one accent colour (red by default).
- **Icons:** Tabler line icons on every item.
- **Assets:** images found on the web, with the background removed automatically (flood-fill, rembg or macOS Vision).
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
| `scripts/casedeck.js` | `createDeck`, 31 blocks, grid helpers, primitives |
| `scripts/get_asset.py` | Download an image, remove its background, trim it |
| `scripts/lift_subject.swift` | macOS Vision subject-lift helper |
| `scripts/setup.sh` | Dependency installer |
| `scripts/render.sh` | Render a .pptx to PNGs |
| `templates/gallery-spec.js` | 20-slide parts bin, each slide a different layout |

Working files (specs, assets, renders, decks) never go inside this folder.
