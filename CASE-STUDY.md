# Building a product roadmap with an AI agent: the Threadline case study

This is an account of how one designer and an AI coding agent (Claude Code) turned a two-hour Uxcel brief into a roadmap that exists in three forms: a visual page, a structured backlog on GitHub, and a project board with timeline views. It covers what the brief asked for, how each part was answered, what went wrong along the way, the prompts that would have got there faster, and how the same work could run as an agentic workflow.

Threadline, its team and every number in the roadmap are fictional.

## Where to look

| What | Where |
|---|---|
| Visual roadmap | [`index.html`](index.html) |
| Lifecycle view (six phases on one screen) | [Project view 1](https://github.com/users/bromso/projects/40/views/1) |
| Gantt view (deliverables by phase) | [Project view 4](https://github.com/users/bromso/projects/40/views/4) |
| Kanban view | [Project view 2](https://github.com/users/bromso/projects/40/views/2) |
| Table view | [Project view 3](https://github.com/users/bromso/projects/40/views/3) |
| Milestones | [Repository milestones](https://github.com/bromso/uxcel-roadmap/milestones) |
| Labels | [Repository labels](https://github.com/bromso/uxcel-roadmap/labels) |
| Dates, phases and estimates as data | [`roadmap-dates.csv`](roadmap-dates.csv) |
| Script that fills the board from that data | [`scripts/fill-project-fields.mjs`](scripts/fill-project-fields.mjs) |

## The brief

A startup is entering the SaaS market with a team-collaboration product. Resources are limited and deadlines are tight. Leadership wants a phased roadmap that balances short-term wins with long-term growth. The brief sets four tasks:

1. Outline product phases from concept to launch and beyond.
2. Define milestones and deliverables for each phase, including beta releases and feature updates.
3. Identify feedback loops that bring user insight and analytics into future iterations.
4. Outline risk factors and mitigation strategies.

Submissions are judged on clarity, completeness, relevance, impact and feasibility.

## The first decision: narrow the product

"Streamlining team collaboration" describes Slack, Notion, Linear and Teams. A roadmap built on that sentence has no basis for choosing one feature over another, so every prioritisation call looks arbitrary.

We picked a wedge instead. Threadline is for product, engineering and design teams of 10 to 150 people at remote or hybrid software companies. Their problem is specific: decisions get made in chat threads and are lost within days. The product is a decision thread (a question, options, a decider, a deadline) that ends in a recorded decision with owners, synced to the tools the team already uses.

That choice did most of the work on the "relevance" criterion. It also made the "limited resources" constraint concrete: a nine-person team can build a decision workflow that integrates with Slack and Jira, and cannot build a replacement for them. The list of things deliberately not built (chat, video, task management, native mobile apps) follows directly from it.

## How each task was answered

| The brief asks for | What we made |
|---|---|
| Phases from concept to launch and beyond | Six phases over 18 months: Discovery, Alpha, Beta, Launch, Growth, Scale. Each is a parent issue with its deliverables nested under it. |
| Milestones and deliverables, with betas and feature updates | 16 dated milestones: a kickoff, six gates, and nine releases or reports. Nine release issues: alpha 0.1, betas 0.5 and 0.8, open beta, v1.0, v1.1, v1.3, v1.5 and v2.0. 54 deliverable issues, each with start, target, confidence and an estimate. |
| Feedback loops | 12 issues, each with a signal, the decision it informs, a cadence and an owner. The page shows the cycle that lets feedback displace planned work: collect, synthesise, decide, ship, measure, close the loop. |
| Risks and mitigations | 12 issues with likelihood, impact, an early-warning trigger, a mitigation, a contingency and an owner. Each has an exposure window so it appears on the timeline. |

And against the evaluation criteria:

- **Clarity.** One page tells the story in order. The board answers "what, when, who" with a Lifecycle view of six bars and a Gantt view grouped by phase.
- **Completeness.** Every phase ends in a gate with measurable exit criteria and a go, adjust or stop rule.
- **Relevance.** A table on the page maps each user need to a roadmap theme, a business objective and a metric.
- **Impact.** One north-star metric (teams closing three or more decisions a week) with targets at every gate.
- **Feasibility.** Estimates total 397 person-weeks against 794 available, so planned work takes half of capacity. Dates carry a confidence level: high through alpha, medium through launch, low after that.

## How the work went

The order below is the order it happened in, including the detours.

1. **The page first.** The agent wrote the full roadmap as a single self-contained HTML page and checked it in a browser at desktop and phone widths. This fixed the content before any tooling was involved.
2. **Then the backlog.** The roadmap was created as GitHub issues with labels and milestones.
3. **A restructure.** The first pass used milestones for phases. A recommendation from an earlier conversation said milestones should be gates and releases, so that they show as vertical lines on a timeline, with phase as a field. 69 issues were relabelled and reassigned to 15 new milestones, and risk and feedback-loop issues were added.
4. **Dates as data.** Start and target dates were extracted into a file. The first version covered only the 69 issues that had dates. The designer pointed out that there were 93 issues, and the file was extended to cover all of them.
5. **A script for the board.** The agent could not reach the project board at all (see below), so it wrote a script for the designer to run locally. It grew in three steps: dates, then phase, type and confidence, then estimates.
6. **Structure.** Every issue was assigned, given a milestone and nested under one of eight parent issues, so the board's built-in assignee, milestone and sub-issue progress columns fill by themselves.
7. **Views.** The Lifecycle and Gantt views were configured by hand from settings the agent proposed.

### What went wrong, and what it taught us

- **The agent had no access to the project board.** Its GitHub access was scoped to one repository, and a user-level project sits outside that. Everything on the board was done by the designer, either by hand or with the script. This was the single largest source of back-and-forth. It should have been established in the first message.
- **The timeline was empty at first.** Dates lived in issue bodies and a file, and a project board only draws bars from its own date fields. Data in the wrong place is invisible.
- **A filter matched nothing.** `type:Epic` returned zero items because `type:` can mean GitHub's built-in issue type. Filtering by label worked.
- **The data model was decided too late.** Phases became labels, then fields, then parent issues. Estimates arrived after the scoring table, which then had to be recalculated. Deciding the model up front would have saved three rounds.
- **False precision.** Exact dates 14 months out look naive for a seed-stage startup. Confidence levels and quarter-level estimates for 2028 were added in response.
- **Linked pull requests are for show.** No pull request implements fictional work. The links on the board point to the pull requests that set each issue's dates, and should be read as a demonstration of the column.
- **The script was never tested against the real board by the agent.** It was tested against a stand-in for the GitHub command-line tool. The first real run was the designer's.

## The prompts, refined

The session ran on short prompts, many of them a single line: "Create roadmap issues", "but there are 93 issues", "and milestones", "and parent issue". Each one worked, but each also triggered a round of rework because it revealed a requirement the previous step had not known about.

The refined versions below fold what we learned into six prompts. The pattern is the same in each: say what the output is for, name the system it must land in and what access exists, define the data before creating anything, and state how the result will be checked.

### 1. Strategy before roadmap

Originally: *"Can you create a fictional roadmap, that is extensive, based on the requirements of this school task"* followed by the pasted brief.

```text
Here is a product-roadmapping brief: [brief].

Before writing any roadmap, propose three narrow wedges for this product.
For each, give: the specific team that has the problem, what they do about it
today, why a small startup could win it, and what it would rule out building.
Recommend one and say what would change your mind.

Constraints: the company is seed-stage with about nine people. State every
number you invent as an assumption.

Ask me one question at a time if something blocks you. Do not start the
roadmap until I pick a wedge.
```

### 2. The roadmap as a document

```text
Using the wedge we agreed, write the roadmap as one self-contained HTML page.

It must cover, in this order: context and strategy, user needs mapped to
business objectives, an 18-month timeline, phases with deliverables and exit
gates, prioritisation with scores, metrics with a target at every gate,
feedback loops, a risk register, and rules for what happens when a gate is
missed.

Requirements:
- Every phase ends in a gate with measurable criteria.
- Dates carry a confidence level; anything past 12 months is a quarter, not a day.
- Effort is in person-weeks, and total planned effort is checked against team
  capacity.
- WCAG 2.2 AA, light and dark mode, prints to PDF.

Render it in a browser at desktop and phone widths and fix what you find
before showing me.
```

### 3. The data model, before any issue exists

This prompt did not exist in the session, and its absence caused most of the rework.

```text
We will publish this roadmap to a GitHub repository and a GitHub Projects
board. Before creating anything, propose the data model as a table:

- Which roadmap concepts become issues, milestones, labels, parent issues and
  project fields, and why.
- The columns of one CSV file that will be the single source of truth: issue,
  title, phase, type, start, target, confidence, estimate, milestone, parent.
- Which rows have blanks and why (for example, risks have no estimate).

Milestones should be gates and releases, so they show as markers on a
timeline. Phases should be a field and a parent issue, not a milestone.

Show me the model and ten sample rows. Create nothing yet.
```

### 4. Access, stated up front

Originally: a bare link to the project board.

```text
The roadmap will live in two places:
- Repository: bromso/uxcel-roadmap
- Project board: https://github.com/users/bromso/projects/40

First, check what you can read and write in each, and tell me. For anything
you cannot reach, propose how I will do it: a script I run locally, or steps
in the interface. Do not assume access you have not tested.
```

### 5. Create the backlog from the data

Originally spread across: *"Create roadmap issues"*, *"give the risks dates too"*, *"add effort estimates to the issues and the script"*, *"assign all issues to me"*, *"and milestones"*, *"and parent issue"*.

```text
Create the backlog from the CSV.

- One issue per row, with a field table at the top of the body.
- Labels for type, phase, workstream and confidence.
- One milestone per gate and release, with due dates.
- One parent issue per phase, plus one for feedback loops and one for the
  risk register. Every other issue is a sub-issue of exactly one parent.
- Assign every issue to me.

When done, verify and report: issue count by type, issues without a
milestone, issues without a parent, issues without dates. Each of the last
three should be zero or explained.
```

### 6. Fill the board and set up the views

Originally: *"i've added the fields, can you fill them out?"*, *"Why can't I see the gantt chart"*, *"Can you help me create good options for the Gantt view"*.

```text
Write a script that fills the project's fields from the CSV: Start and Target
(date), Phase, Type and Confidence (single select), Estimate (number).

- It has a dry-run mode that changes nothing.
- It validates everything before writing anything, and stops with a clear
  message if a field or option is missing.
- It is safe to run twice.
- Test it against a stand-in for the GitHub CLI and tell me exactly what was
  and was not tested.

Then give me the settings for three views: a Lifecycle view with one bar per
phase, a Gantt view of deliverables grouped by phase, and a table of risks.
Use label filters, since I have not told you my field names.
```

## Running this as an agentic workflow

The session was a conversation. The same work can run as a pipeline, and the lessons above say where the human belongs in it.

**One source of truth.** The CSV is the roadmap. Issues, milestones, board fields and the page's tables are all projections of it. A change to the plan is a change to one file.

**Stages and who does them.**

| Stage | Done by | Human decision |
|---|---|---|
| Wedge and strategy | Agent proposes three options | Picks one |
| Roadmap content | Agent drafts; a second agent, given only the brief and the criteria, reviews it cold | Approves gates, pricing and targets |
| Data model | Agent proposes | Approves before anything is created |
| Per-phase deliverables | One agent per phase, in parallel, each writing rows for the CSV | None |
| Consistency check | Script, with no model involved | None |
| Publish to GitHub | Script, triggered by merging a pull request | The merge is the approval |

**Checks that need no model.** The useful guardrails are plain assertions that run on every change: every issue has dates, a milestone and a parent; no target precedes its start; planned effort per phase stays under a set share of capacity; every gate has criteria; the scoring table's effort figures equal the issue estimates. Two of the session's errors (the 69-of-93 file and the scoring table drifting from the estimates) would have been caught by these.

**The pull request as the approval step.** Each change to the plan arrives as a pull request that edits the CSV. A reviewer sees a diff of dates and estimates, which is far easier to judge than a regenerated document. Merging triggers the sync.

**Access is the real constraint.** The board sync needs a token with project access, stored as a repository secret and used by a workflow that runs the fill script on every merge to `main`. In our session that access did not exist, which is why a person had to run the script. Granting it narrowly (one project, write to fields only) is what turns this from an assisted workflow into an automated one.

**What stays human.** Choosing the wedge. Setting the gate criteria. Deciding how confident to be about a date. Reading the result and saying "but there are 93 issues". The agent was fast at producing structure and slow to notice what it had left out; the corrections that mattered came from someone looking at the board and seeing that it was empty.

## What we would do differently

1. Agree the wedge before writing a line of roadmap.
2. Test access to every target system in the first five minutes.
3. Define the data model and the CSV before creating a single issue.
4. Put estimates in from the start, so capacity can argue with ambition early.
5. Write the checks before the content, and run them on every change.
