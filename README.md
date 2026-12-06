# Reo Operator

**From "Ask Reo" to "Delegate to Reo."** A product concept and working prototype for an AI GTM agent: you give it a go-to-market objective, and it builds the plan to achieve it.

**[Live demo](https://reodev.netlify.app/)** · **[Slide deck](https://reodev.netlify.app/deck)** · **[Product thesis (PDF)](./Reo%20Operator%20-%20Product%20Thesis.pdf)**

![Reo Operator home screen](docs/screenshots/home.png)

> Independent product concept built around [Reo.dev](https://www.reo.dev/). Not affiliated with or endorsed by Reo. All companies, people and signals in the demo are fictional sample data.

## The idea

Reo has built a strong intelligence layer for developer-led GTM: developer signals, an identity and account graph, intent scoring, segments, playbooks and a copilot. But the user is still the orchestrator. They decide which accounts matter, who to contact, which play to run and what to say.

Reo Operator moves the human from **orchestrator to approver**:

| Copilot | Operator |
|---|---|
| User asks a question | User gives an objective |
| AI provides an answer | AI builds a plan |
| User picks the next step | AI proposes the next step |
| User finds the right play | AI selects and composes plays |
| **Ask** | **Delegate** |

The core principle: **autonomous planning, human-controlled execution.** Nothing runs until the user approves it.

## What the prototype does

1. **Takes an objective** in plain language, such as *"Find expansion opportunities from our OSS community and generate 20 qualified meetings this month."*
2. **Shows its reasoning** as a trace of tool calls: parsing the objective, running a Reo agent, building a segment and mapping the buying committee.
3. **Builds a plan:** prioritized accounts with intent signals and a "why it matters" for each, the buying committee, the selected GTM play and drafted outreach.
4. **Lets you edit the plan** in chat ("only Europe", "make it 30 meetings") or directly on the workflow canvas.
5. **Creates the workflow only after approval:** Source → Trigger → Condition → Action, with outreach enrolled in the sequencing tool and alerts sent to Slack (simulated).

Six objectives are supported: OSS-to-pipeline expansion, renewal risk, competitive displacement, champion reactivation, sign-up-to-sales handoff and coordinated ads plus outreach campaigns.

| Plan ready for review | Workflow approved |
|---|---|
| ![Plan preview with workflow steps](docs/screenshots/plan.png) | ![Approved workflow with drafted outreach](docs/screenshots/workflow.png) |

## How it's built

The prototype is fully client-side and runs on mock data, so the demo is fast, free to host and needs no API keys.

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS 4**, **shadcn/ui** on Base UI, **Motion** for animation
- **Zustand** for run state

Key files:

| Path | What it does |
|---|---|
| `src/lib/orchestrator.ts` | Drives a run: objective → reasoning → plan → approval, and routes chat messages |
| `src/lib/scenario-engine.ts` | Parses objectives and change requests, scores accounts and builds the plan |
| `src/lib/mock-data/` | Fictional companies, contacts, plays, outreach templates and reasoning steps |
| `src/components/chat/` | Chat panel, reasoning trace and plan-ready card |
| `src/components/canvas/` | Plan workspace: account cards, buying committee, workflow canvas and outreach preview |
| `public/deck/` | The product-thesis slide deck, served at `/deck` |

## Run it locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Roadmap thinking

Start with one delegated job, then expand:

- **V1, Recommend:** "Which accounts?"
- **V2, Plan:** "What should we do?"
- **V3, Execute:** "Run this play."
- **Vision, Optimize:** "Own this GTM motion."

> Signals tell Reo **what's happening**. Playbooks encode **what to do**. Operator decides **what to do next**.

## Author

Built by Pratik Prakash.
