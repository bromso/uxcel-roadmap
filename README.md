# Threadline product roadmap

A fictional 18-month product roadmap for a team-collaboration SaaS, written for the Uxcel brief "Build a Product Roadmap". Threadline, its team and all figures are invented.

- **Visual summary:** `index.html`, a single self-contained page that also prints to PDF.
- **Case study:** [`CASE-STUDY.md`](CASE-STUDY.md), how the project was made, the prompts behind it and how it could run as an agentic workflow.
- **Working roadmap:** the issues and milestones in this repository, meant to be shown on a GitHub Projects board.

## Strategy

**Target user.** Product, engineering and design teams of 10–150 people at remote or hybrid software companies. They already pay for Slack or Teams and an issue tracker. Today they make decisions in chat threads, then lose them: people re-open settled questions, colleagues in other time zones read hundreds of messages to catch up, and agreed actions never reach the tracker.

**Product.** A decision thread is a structured discussion with a question, options, a deadline and a decider. Closing it produces a decision record, owners and tasks that sync to Slack, Linear and Jira.

**Business goal.** Reach about €70–85k MRR and 520 paying teams by June 2028, with SOC 2 Type II in place, to support a Series A.

**Trade-offs.**
- Integrate with chat and trackers instead of replacing them. Smaller build, weaker lock-in.
- Self-serve first, sales-assisted only from phase 5. Slower large deals, lower cost of growth.
- A phase ends when its exit criteria are met, so later dates carry lower confidence.

**Not building.** Built-in chat or video, native mobile apps, task management, on-premise hosting.

## How the repository maps to the roadmap

| Roadmap element | In this repository |
|---|---|
| Phases | Labels `phase: 0 discovery` to `phase: 5 scale` |
| Milestones | 16 repository milestones: a project kickoff, six gates and nine releases or reports, with due dates |
| Parent issues | 8 issues labelled `type: epic`: one per phase, one for feedback loops, one for the risk register. Every other issue is a sub-issue of one of them |
| Deliverables, releases, gates | Issues labelled `type: deliverable`, `type: release`, `type: gate` |
| Feedback loops | 12 issues labelled `type: feedback loop`, each with signal, decision, cadence and owner |
| Risks | 12 issues labelled `type: risk`, with `likelihood:` and `impact:` labels, trigger, mitigation and contingency |
| Date confidence | Labels `confidence: high`, `medium`, `low` |
| Workstream | Labels `product`, `research-design`, `integrations`, `platform-trust`, `go-to-market`, `operations` |

Each issue body opens with a table holding Phase, Type, Start, Target and Confidence.

## Setting up the project board

1. Add all issues from this repository to the project. Every issue is assigned and has a milestone and a parent, so the built-in Assignees, Milestone, Parent issue and Sub-issues progress columns fill by themselves once shown.
2. Create the fields `Phase`, `Type` and `Confidence` (single select), `Start` and `Target` (date) and `Estimate` (number). `Type` needs the options Deliverable, Release, Gate, Feedback loop, Risk and Epic. Fill them with the script below.
3. Roadmap view: layout Roadmap, dates `Start` and `Target`, grouped by `Phase`, markers on for milestones, filtered to exclude `Type` Risk and Feedback loop.
4. Risks view: table filtered to `label:"type: risk"`.
5. Feedback loops view: table filtered to `label:"type: feedback loop"`.

## Dates

`roadmap-dates.tsv` and `roadmap-dates.csv` (same content) list all 102 issues in issue order with Phase, Type, Start, Target, Confidence and Estimate, for filling the board's date fields. Feedback loops run from the phase they become active in to the end of the roadmap. Risks span their exposure window, from the point the risk becomes live to the point it stops mattering or the roadmap ends.

### Effort estimates

The Estimate column is in person-weeks across the whole team, and each issue carries the same figure in its table. Risks have no estimate: their mitigation work sits in the deliverables.

| | Estimate (person-weeks) | Team capacity (people × weeks) |
|---|---|---|
| Phase 0 · Discovery | 29.5 | 72 |
| Phase 1 · Alpha | 48.5 | 117 |
| Phase 2 · Beta | 67.5 | 117 |
| Phase 3 · Launch | 45.5 | 130 |
| Phase 4 · Growth | 90.5 | 195.5 |
| Phase 5 · Scale | 67.5 | 162.5 |
| Feedback loops, whole roadmap | 48 | |
| **Total** | **397** | **794** |

Planned work takes about half of total capacity. The rest covers feedback-driven work and quality (the 20% + 20% reserve), support, sales, hiring and running the company. Capacity assumes 9 people through beta, growing to 13 by June 2028.

### Filling the board from the file

`scripts/fill-project-fields.mjs` writes Start, Target, Phase, Type, Confidence and Estimate from `roadmap-dates.csv` to the project's fields. It needs Node 18 or later and the GitHub CLI signed in with project access.

```bash
gh auth refresh -s project
```

```bash
node scripts/fill-project-fields.mjs --dry-run
```

```bash
node scripts/fill-project-fields.mjs
```

- Start and Target must be date fields. Phase, Type and Confidence can be single-select or text fields. Estimate must be a number field.
- A single-select option matches with or without the phase number, so `0 · Discovery` in the file fits an option named `Discovery`. If an option is missing, the script stops before writing anything and lists what to add.
- Risks have no phase, confidence or estimate, feedback loops have no confidence, and parent issues have no estimate (theirs is the sum of their sub-issues); blank values are left untouched.
- If a field has another name, pass it with `--start-field`, `--target-field`, `--phase-field`, `--type-field`, `--confidence-field` or `--estimate-field`. A Phase, Type, Confidence or Estimate field that does not exist is skipped with a warning.
- Issues that are not on the board are skipped and listed at the end.
