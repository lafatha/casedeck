# casedeck storylines: the order comes from the context

A deck's slide order is not a template. It comes from **what the deck has to do for its audience**. This file gives 14 storyline patterns (SL01-SL14), each with two or three alternative orders, and the rules for picking and bending them. `scripts/plan_check.js` rejects a plan whose order repeats an earlier deck.

## 0. Structure the problem before ordering slides

Consultants decide what the deck must prove before deciding what it shows.

1. **Governing question:** one sentence the whole deck answers ("How does the client lock in procurement savings within twelve months?"). In plan.json: `"question"`.
2. **Issue or hypothesis tree:** split the question into 2-4 branches that do not overlap and together cover it (mutually exclusive, collectively exhaustive). Use issues ("Where does value leak? How do we capture it? What does it take?") when the answer is open, hypotheses ("Leakage sits in off-contract buying") when the source already argues one. In plan.json: `"tree"`.
3. **Every core slide answers one branch** (`"branch"`), and every branch has at least one slide. plan_check enforces both.
4. **Titles are the answers.** Each title is a claim with its so-what; read alone in order, the titles form the executive summary. plan_check rejects topic labels ("Background", "Market overview") and titles under five words without a number.
5. **Ghost deck:** `plan_check.js plan.json --ghost` prints the question, the branches and the titles in order. Show it to the user and get approval before writing any spec (SKILL.md workflow step 3).
6. **Pick the storyline below** to order the branches: the storyline says in which order the branches are told, the tree says what each part must prove.

Deck modes change the size, not the logic: **quick** (3-5 slides, question and tree optional), **standard** (6-12), **full** (13+; a main block may return once, 4+ slides apart, and appendix slides go after the story, left out of the rhythm checks).

## 1. Pick the pattern from the context

Read the request and the source, then answer three questions:

1. **What must the audience do after the deck?** Decide, approve money, choose a vendor, change how they work, learn something, or just be informed.
2. **Do they already agree with the answer?** If yes, lead with the answer and spend the deck on "how". If no, earn it: tension first, evidence, then the answer.
3. **What is the strongest material?** A striking number, a customer voice, a clear before/after, a framework or a plan. Open with the strongest piece the pattern allows.

| Context signal | Pattern |
|---|---|
| "proposal", "pitch", "why us", consulting offer | SL01 Proposal |
| "assessment", "audit", "diagnostic", "current state", problems found | SL02 Diagnostic |
| "business case", "investment", "should we", budget approval | SL03 Business case |
| "roadmap", "implementation", "rollout", "plan", "transformation programme" | SL04 Implementation plan |
| "select", "compare", "which tool / vendor / option" | SL05 Option selection |
| "research", "survey", "interviews", "findings", thesis chapter | SL06 Research findings |
| "strategy", "vision", "operating model", "target state" | SL07 Strategy |
| "market", "industry", "competitors", "landscape" | SL08 Market scan |
| "training", "explain", "how it works", onboarding | SL09 Explainer |
| "status", "progress", "steering committee", "update" | SL10 Status update |
| "lessons", "post-mortem", "what went wrong", review of a past project | SL11 Retrospective |
| "risk", "compliance", "controls", "governance" | SL12 Risk and governance |
| "case study", "success story", "how company X did it" | SL13 Case story |
| "product", "platform", "tool overview", "capabilities" | SL14 Product or platform |

If two patterns fit, merge them: take the opening of the stronger one and the closing of the other.

## 2. The patterns

Each line is a sequence of **slide roles**. A role is not a block. For example, "Evidence" can be a chart, a heatmap, a quote wall or a photo. Choose the block from the content shape (`layouts.md` section 1) and the recipe from `variants.md`.

**SL01 Proposal**
- A, answer first: Executive summary -> Client situation -> What is at stake -> Our approach -> Phases and timeline -> Team and roles -> Why this works
- B, tension first: The cost of doing nothing -> Root causes -> Ambition -> Approach -> Plan -> Proof from similar work (only if the source has it)
- C, framework first: The framework (house or pillars) -> Each pillar in turn -> How it comes together -> Plan

**SL02 Diagnostic**
- A: Headline verdict -> Where value leaks (tree) -> Evidence per cause -> Readiness heatmap -> Priorities -> Next steps
- B: Heatmap of the whole picture -> Zoom into the two worst cells -> Root causes -> What to fix first
- C: Voices from the field -> What the data says -> Gap between the two -> Implications

**SL03 Business case**
- A: The ask -> Value at stake -> Bridge (waterfall) -> Costs and timing -> Risks -> Decision needed
- B: Options -> Scoring -> The pick -> Value and cost of the pick -> Risks -> Ask
- C: Big number first -> What drives it -> Sensitivities -> Phased investment -> Ask
- D (case competition, ideas first): Executive summary (SCQA or numbered panels + headline numbers) -> Background or industry -> Problem framing (issue tree, root cause) -> Analysis (customer persona, competitor, internal) -> Named strategy (letter framework, pillars) -> One slide per initiative -> Implementation roadmap -> Financial projection (1-3 slides) -> Risks -> Conclusion. In 6 slides: summary -> problem -> customer -> strategy and roadmap -> how the main initiative works -> financials and risks.
- Every variant: the financial slides come from one `cd.finModel` (variants.md group X), and the executive summary quotes the same NPV, IRR and payback.

**SL04 Implementation plan**
- A: Destination (target state) -> Waves -> Roadmap (gantt or milestones) -> Governance (org tree) -> Adoption -> Risks
- B: Roadmap first -> Phase deep-dives -> Gates -> Team and rhythm (cycle)
- C: Maturity stairs (from -> to) -> What each step needs -> Timeline -> Signals to track

**SL05 Option selection**
- A: Decision first -> Criteria -> Scoring -> Why the winner -> Risks of the winner -> Next steps
- B: Long list (logo wall) -> Short list -> Side by side -> Bubble chart of value vs effort -> Pick
- C: Needs -> How each option meets them (heatmap) -> Cost -> Pick

**SL06 Research findings**
- A: Key finding -> Who we asked -> Finding 1, 2, 3 with evidence -> What it means
- B: Quotes first -> Themes -> Frequency of themes -> Implications -> Open questions
- C: Surprising number -> Explanation -> Segments -> Recommendations

**SL07 Strategy**
- A: Aspiration (statement) -> Where to play -> How to win (house) -> Initiatives -> Roadmap -> Enablers
- B: Forces of change -> Choices (bubble chart or quadrant) -> Chosen path -> What it takes
- C: From -> to (side by side) -> Pillars -> Measures -> First 100 days

**SL08 Market scan**
- A: Market in one number -> Segments (stacked bars) -> Players (logo wall) -> Positioning (bubble chart) -> White space -> Implications
- B: Trends -> Who wins from each trend -> Our position -> Moves

**SL09 Explainer**
- A: What it is (photo or screenshot) -> Why it matters -> How it works (process or cycle) -> Who does what -> Common mistakes -> Checklist
- B: The problem it solves -> Parts (icon grid) -> Flow -> Example -> Tips

**SL10 Status update**
- A: Status verdict (traffic of key numbers) -> Milestones done and next -> Issues -> Decisions needed
- B: Decisions needed first -> Why (evidence) -> Progress -> Risks

**SL11 Retrospective**
- A: What happened (milestones) -> What went well -> What did not -> Root causes -> Lessons -> Changes
- B: The outcome versus plan (slope or bar compare) -> Causes -> Lessons -> Commitments

**SL12 Risk and governance**
- A: Risk heatmap -> Top risks -> Controls -> Owners (org tree) -> Review cycle
- B: Obligations -> Gaps (status table) -> Fixes -> Rhythm

**SL13 Case story**
- A: Result first (hero number) -> Starting point -> What they did (milestones) -> How (pillars) -> Lessons
- B: Starting point -> Turning point (statement) -> Steps -> Result -> What transfers to us

**SL14 Product or platform**
- A: Product in one picture (photo panel) -> What it covers (hub or icon grid) -> How it fits the stack (logo wall) -> Rollout -> Value
- B: User problem -> Day in the life with the product -> Capabilities -> Integrations -> Adoption

## 3. Bending rules (never take a pattern as it is)

1. **Choose the variant (A/B/C) from question 2 in section 1**, not always A.
2. **Cut or merge roles** to fit the slide count. With 4 slides, keep the opening, the strongest middle role and the ending. With 10, split middle roles (one slide per pillar, finding or phase).
3. **Move one role** when the material demands it: a striking number goes first even in a pattern that opens with context.
4. **Different context, different order.** Two decks on the same topic for different purposes (a proposal and a status update about the same programme) must not share an order.
5. **Never repeat your last deck's order.** `plan_check.js --history` compares the plan with earlier decks and fails when the role or block sequence matches too closely.
6. **The ending also varies:** decision needed, next steps, risks, a verdict strip, a checklist or open questions. "Next steps" is not the default.
7. **No filler roles.** Every slide still has a conclusion title (rule 8). No agenda, divider or thank-you slides (rule 2).

## 4. Rhythm: keep the deck from feeling monotonous

Read the plan as a sequence and alternate these four things from slide to slide:

| Dial | Values | Rule |
|---|---|---|
| **Weight** | `text` (lists, tables, cards), `visual` (diagram, photo, framework), `data` (chart, heatmap) | never three in a row with the same weight; never two dense tables in a row |
| **Direction** | `horizontal` (left to right flow, columns), `vertical` (stacks, trees, timelines down), `radial` (hub, cycle, venn), `grid` (tiles, matrices) | change direction from one slide to the next |
| **Emphasis position** | where the gradient or hero sits: `left`, `right`, `top`, `bottom`, `centre`, `none` | not in the same place on two slides in a row |
| **Density** | `light` (one hero item + a fact panel, 60-120 words), `medium` (3 panels, 120-170 words), `dense` (4-5 panels or a 6+ row table, 170-250 words) | most slides are `medium` or `dense`; `dense` may follow `dense` |

Light slides are the exception: at most one in every five, never two in a row. A light slide (`statement`, `heroStat`, `venn`, `photoPanel`, `cycle`) is still a core slide with a conclusion title and a support panel of facts beside or under the hero item.
