# Sanvada

> "This AI is progressively getting to know me."

Sanvada is a **personalized human-development system**: it progressively
understands a person through longitudinal Human Context, works with their
inner world, and helps them develop capabilities, advance toward their
aspirations, and expand what they can do and experience in the real world
— through experiences and human connections, not endless conversation.

**Conversation is a means. Human development is the purpose. Real life
is where it must show up.** Sanvada must increase a person's capacity to
act in the real world, not their dependence on Sanvada.

Sanvada is **not** a generic chatbot, not an academic tutor, not a
productivity app, not a mental-health/diagnosis app, not a traditional
social network, not a course platform, and not a universal skill catalog
imposed on everyone. It works from each person's individuality: it does
not assume everyone wants to start a business, be more productive, or
pursue the same goals.

**Who it is for:** young people **18–25** with aspirations, curiosity,
and things they want to do with their lives, personally and
professionally. The audience is **not** defined by university career or
academic needs; the university is a possible access, validation, and
distribution channel, not the conceptual center of the product.

**How it works — inner world ⇄ outer world:** Human Context is the
longitudinal, structured, evolving, revisable representation of the
person's inner world (identity, emotions, beliefs, values, aspirations,
capabilities, conflicts, uncertainties). Experiences, actions, and
relationships are the outer world. The loop is continuous: what we live
transforms how we understand ourselves, and what we discover about
ourselves transforms how we live. Experiences must be able to produce
results **outside the app** and feed back into Human Context — that
real-life transfer is the point, not an afterthought.

**The problem it solves:** the user needs more than information or
advice. They need to understand themselves, discover what is holding
them back — fear of rejection, insecurity, disorganization, lack of
initiative, difficulty connecting, and similar obstacles — develop
relevant capabilities, find opportunities, and turn aspirations into
real experiences.

The technical thesis track — the pipeline that turns interaction into a
calibrated, versioned model of a person, and the **Understanding Quotient
(UQ)** metric — continues inside this product definition (see below and
[`docs/UNDERSTANDING.md`](docs/UNDERSTANDING.md)). The app is the
development system itself, not a demo vehicle for an API; the API is an
integrable technical capability, not the product definition.

**The metric:** per-user selection accuracy — hit@1/MRR on held-out user
decisions — normalized by the user's own self-agreement into the
**Understanding Quotient (UQ)**. UQ = 1 is telekinesis. The API is sold
on ΔUQ: *sin mi API vs con mi API*, measured on the builder's own data.
Full framing: [`docs/UNDERSTANDING.md`](docs/UNDERSTANDING.md).

## What it is / what it is not

- Sanvada is a personalized human-development system (longitudinal Human
  Context + experiences + human connections), **not** a generic chatbot,
  academic tutor, productivity app, mental-health/diagnosis app,
  traditional social network, course platform, or universal skill catalog.
- Human Context is **structured data**, not one giant prompt; Postgres is the source of truth. Historical interpretations are versioned, never silently erased. Contradictions are preserved as legitimate information.
- The user **owns and controls** their representation. No artificial personality or mental-health scores. No diagnosis. No cross-user learning without opt-in.
- Experiences must be able to produce results outside the app and feed
  back into Human Context. Reflection and self-knowledge can be valuable
  in themselves, but action in the real world is fundamental — without
  turning development into permanent obligation or productivity pressure.
- Not analytics (PostHog), not agent observability (Langfuse), not memory infra (Mem0): Sanvada predicts the user's next choice and proves it.
- Research LLM work (Python/Unsloth) is separated from the production app, which intentionally avoids Python, FastAPI, LangGraph, and a VPS.
- **Pivot scope (2026-11-29, Iterations 1–4 of 6):** Iteration 1
  (docs-only product pivot), Iteration 2 (Social Foundation),
  Iteration 3 (Proactive Development), and Iteration 4 (Composio
  Integration Foundation — evaluation + provider-independent seam, no
  live provider) are done. Social Sanvada has a
  connection domain (`src/domains/connections/`): proposals with
  motives (learning, mentorship, collaboration, community, human
  support), a mutual-acceptance state machine (proposed →
  awaiting_other → accepted / declined), contact exchange only after
  mutual acceptance and explicit consent, availability flags,
  rejection respected (no re-proposal without a new explicit reason),
  and connection outcomes recorded as evidence in the existing
  Evidence system. Compatibility criteria and weights are **not**
  decided (plan §13) — the domain refuses to rank candidates instead
  of faking a score. The Development Agent now also initiates: it
  detects opportunities from Human Context claims, experience history,
  and stagnation signals (`src/domains/development/proactive.ts` +
  Zod contracts in `src/shared/schemas/proactive.ts`) and proposes
  experiences (inner, outer, social, mixed) as invitations — each
  framed as a hypothesis and linked to the aspiration(s) and context
  claim(s) it relates to, or it is refused. Silence is valid: with no
  genuine opportunity it proposes nothing. Proposals are never
  commands, never stated certainties, and never pushed twice without a
  new explicit reason; what was learned from an outcome is recorded as
  Evidence, so future proposals adapt. Frequency, cooldowns, and
  stagnation thresholds are **not** decided (plan §13) — every limit
  is a caller-supplied parameter with no invented default. No internal
  chat, feed, or followers are built, here or anywhere. The
  integration seam is Iteration 4 (evaluation + provider-independent
  port + manual default, no live provider — see
  [`docs/integrations.md`](docs/integrations.md)); thesis alignment
  is Iteration 5 (done 2026-11-29, docs-only — see
  [`docs/thesis/thesis.md`](docs/thesis/thesis.md)): problem,
  research question, and objective reformulated to the new orientation
  (plan §9); evaluation dimensions A (human understanding), B
  (experience selection), C (real-life transfer) with variables and
  indicators; evaluation protocol with thresholds, instruments, and
  study duration explicitly TBD (plan §13); the Experience Selection
  Model mapped to dimensions B and C (LaMP-2 Tier-1 hit@1 0.300 / MRR
  0.500 / ECE 0.139 measured; GPU run, calibration reporting, and
  dimensions A/C indicators pending — protocol, not results); the only
  model of our own to be trained remains the Experience Selection
  Model; social scope bounded to a possible prototype, not a
  social-network investigation. No quantitative thresholds,
  instruments, or results were invented.
  Iteration 6 (done 2026-11-29, PREPARED — see
  [`docs/first-user-validation.md`](docs/first-user-validation.md)):
  first-user validation protocol (setup, daily/weekly rhythm, the 8
  observation questions from plan §11), a Zod observation schema
  (free text, no rating scale — none is defined), a fictional JSONL
  example template, and a tested mapping that records observations as
  Evidence through the existing `createEvidence` mechanism. Prepared
  means ready for Roger to use the product as first user; the
  validation itself has NOT happened. Supabase is still not applied,
  so data lives in the fallback store and does not persist across
  restarts, and `/experiences` and `/self-map` still show demo data.
  Plan: [`docs/plans/sanvada-pivot-social-iteration.md`](docs/plans/sanvada-pivot-social-iteration.md).

## Status

- **Fases 0–16 done (2026-09-27):** SCREAM app, Supabase migrations 001–007, Human Context, Memory, Mind, Companion, Development, Experiences, Sentient UI, research infra, benchmark harness, QLoRA prep, production selection model behind contract, A/B evaluation, hardening, thesis.
- **2026-11-29 — Pivot Iteration 1 (Product Pivot) done:** product
  redefined as a personalized human-development system for 18–25s
  (plan `docs/plans/sanvada-pivot-social-iteration.md`); README,
  PROJECT_BRIEF, UNDERSTANDING §1/§6, and STATUS updated. Docs-only;
  no code, schema, or app change.
- **2026-11-29 — Pivot Iteration 2 (Social Foundation) done:**
  connection domain (`src/domains/connections/` + Zod schemas in
  `src/shared/schemas/connections.ts`): motives, mutual-acceptance
  state machine, consent-gated contact exchange, availability flags,
  no-insistence re-proposal rule, outcomes as Evidence; ranking
  explicitly refused (criteria/weights open, plan §13). No chat, feed,
  or followers. Next: Iteration 3 (Proactive Development).
- **2026-11-29 — Pivot Iteration 3 (Proactive Development) done:**
  Development Agent aligned with the new orientation (agent logic
  only, no UI): opportunity detection over Human Context claims,
  experience history, and stagnation signals
  (`src/domains/development/proactive.ts`, Zod contracts in
  `src/shared/schemas/proactive.ts`); proactive initiative via
  `DevelopmentAgent.initiateProposals` (silence when nothing genuine,
  duplicates skipped, caller-supplied budget); proposals as
  hypothesis-framed invitations with mandatory aspiration + context
  linkage, refusing certainty/commands and re-proposals without a new
  explicit reason; outcomes recorded as Evidence for adaptation.
  Frequency/cooldowns/stagnation thresholds remain open (plan §13) —
  caller-supplied parameters, no invented defaults. 125/125 vitest
  (31 new), typecheck clean, lint adds zero new issues. Next:
  Iteration 4 (Composio Integration Foundation).
- **2026-11-29 — Pivot Iteration 4 (Composio Integration Foundation) done:**
  evaluation + provider-independent seam, no live provider (see
  [`docs/integrations.md`](docs/integrations.md)). Honest outcome of
  the evaluation: **no external integration is justified for the MVP**
  — inner, outer, social (§7.3: people continue via WhatsApp
  themselves), and mixed experiences all execute without Sanvada
  performing any external tool call, so no provider adapter was built
  and no use case was invented to justify one. What was built: an
  `IntegrationProvider` port (`src/application/integrations/ports.ts`,
  same pattern as the selection-model port) with Zod contracts
  (`src/shared/schemas/integrations.ts`), granular per-action
  authorization as domain types + pure logic (`src/domains/integrations/`
  — exact action, same user, not revoked, not expired; wildcard grants
  rejected; execution without a matching grant is refused and the
  provider is never called), and a `ManualIntegrationProvider` default
  (`src/infrastructure/integrations/`) that executes nothing and returns
  `requires_manual_action` with instructions — never a fake success — so
  the product works with zero providers configured. No provider SDK,
  keys, or live calls; no provider name appears anywhere under `src/`
  (enforced by the boundary test). Specific integrations stay open
  (plan §13); calendar creation and email send are listed as proposals
  to revisit only if first-user validation shows a concrete need.
  142/142 vitest (17 new), typecheck clean, lint adds zero new issues.
- **2026-11-29 — Pivot Iteration 5 (Thesis Alignment) done:**
  docs-only. `docs/thesis/thesis.md` rewritten to the new orientation
  (plan §9): provisional title labeled PROVISIONAL (§9.1); problem,
  research question, and general objective reformulated (§9.2–§9.4);
  evaluation dimensions A/B/C with variables and indicators (§9.5),
  with observational vs causal results explicitly distinguished;
  technical components (§9.6: domain/application/infrastructure/
  interface, Zod contracts, Postgres source of truth, Supermemory as
  retrieval only); model scope (§9.7: only the Experience Selection
  Model is trained, no Human Context Model); social scope (§9.8:
  bounded prototype possible, not a social-network investigation,
  depth TBD by the new thesis order and resources); safety/limits
  (§10) carried over. `docs/UNDERSTANDING.md` §§8–10 updated to
  match (research questions per dimension, roadmap, honest
  limitations); UQ metric and sin/con API protocol kept as the
  technical core of dimension B. The Experience Selection Model work
  is mapped to dimensions B and C: what exists (LaMP-2 Tier-1
  hit@1 0.300 / MRR 0.500 / ECE 0.139; frozen QLoRA spec; harness
  hit@1/MRR/Brier/ECE) vs what is pending (GPU run, calibration
  reporting, dimensions A and C indicators — protocol, not results).
  No quantitative thresholds, instruments, study duration, or results
  invented (all TBD/open per plan §13). 142/142 vitest, 47/47 pytest,
  typecheck clean, lint adds zero new issues.
  Next: Iteration 6 (First User Validation).
- **2026-11-29 — Pivot Iteration 6 (First User Validation) PREPARED:**
  protocol (`docs/first-user-validation.md` — setup prerequisites with
  the honest limits stated plainly: Supabase migrations 001–007 still
  not applied so data lives in the fallback store and does not persist
  across restarts; `AI_GATEWAY_API_KEY` needed for real chat, otherwise
  a demo responder; `/experiences` and `/self-map` still show labeled
  demo data), daily/weekly rhythm for the first-use period (period
  length undecided, plan §13), the 8 observation questions from plan
  §11, and a structured observation record: Zod schema
  (`src/shared/schemas/observations.ts` — free text, no rating scale,
  strict so a `rating` field is rejected), a fictional JSONL example
  template (`docs/first-user-validation/observations.example.jsonl`,
  one EXAMPLE per question), and a tested mapping
  (`recordObservationAsEvidence` in `src/domains/human-context/logic.ts`)
  that records observations as Evidence through the existing
  `createEvidence` mechanism — no second store. Build green, all
  first-use routes (`/chat`, `/experiences`, `/self-map`, `/evolution`)
  verified present. Nothing trained (only the Experience Selection
  Model, plan §9.7); no Composio implementation; no internal chat/feed/
  followers; no causal claims (observations are reported as observed,
  never as effects of Sanvada). **Prepared, not validated: the
  validation itself awaits Roger using the product.** 153/153 vitest
  (11 new), typecheck clean, lint adds zero new issues.
- **Pivot + Social Iteration complete (all 6 iterations).** What remains
  open is plan §13, unchanged: social matching algorithm and
  compatibility criteria/weights; proactive frequency and conditions;
  definitive social availability mechanism; specific Composio
  integrations; exact social prototype scope; experimental instruments
  and study duration; quantitative success thresholds; definitive
  thesis title and structure (subject to the new academic order). Plus
  the standing blockers: Supabase project + apply migrations 001–007 +
  2-user isolation test + `supabase gen types`; GPU worker for
  benchmark + fine-tuning runs.
- **2026-10-06 — thesis reframed:** `docs/UNDERSTANDING.md` (UQ metric, sin/con API protocol, related work). **API v1 live:** `POST /api/v1/ingest`, `/understand`, `/select` + TS client (`src/api-client/`) — see `docs/API.md`. **Training spec frozen:** `research/training/SELECTION_MODEL_TRAINING.md` (GPU run pending).
- **Blocked on Roger:** Supabase project + apply migrations + 2-user isolation test + `supabase gen types`; GPU worker for benchmark + fine-tuning runs.

## API v1 (integrable)

```bash
SANVADA_API_KEY=tu-clave npm run start
```

```ts
import { SanvadaClient } from "./src/api-client/sanvada-client.js";
const sanvada = new SanvadaClient({ baseUrl: "https://tu-sanvada.com", apiKey: process.env.SANVADA_API_KEY! });
await sanvada.ingest("user-123", [{ sourceType: "conversation", content: "prefiero sesiones cortas" }]);
const { selections } = await sanvada.select("user-123", [
  { experienceId: "tour-corto", fit: 0.8, novelty: 0.6, risk: "low" },
]);
```

See [`docs/API.md`](docs/API.md).

## Stack

Next.js 16.3.6 · TypeScript (strict) · React 19 · Vercel AI SDK 7 · AI Elements · Biome · Zod 4 · Tailwind v4 · Supabase (Postgres + Auth + Storage + RLS) · Supermemory (semantic retrieval — never the source of truth) · Vitest

## Quickstart

```bash
cp .env.example .env.local   # fill in as phases land
npm install --legacy-peer-deps  # npm 10.9.4 arborist workaround
npm run dev
```

| command | what |
|---|---|
| `npm test` | Vitest: unit + contract + boundary tests |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | `biome check .` |
| `npm run build` | production build |

## Structure

```
src/
├── app/               # routes: (auth), chat, self-map, experiences, evolution, settings, api/v1
├── api-client/        # SanvadaClient — integrable TS client for API v1
├── domains/           # human-context, experiences, development, conversations, safety, users, connections
├── application/      # mind, companion, development, experience-selection, understanding
├── infrastructure/   # database, memory, llm, auth, notifications, observability, security
├── ui/               # chat, sentient, human-context, experiences, evolution
└── shared/           # schemas (Zod), errors, types, utils
research/             # datasets, generation, training, evaluation, experiments, analysis
supabase/             # SQL migrations
docs/
├── UNDERSTANDING.md  # the thesis: UQ metric, sin/con API protocol, related work
├── API.md            # API v1 integration guide
└── thesis/           # Phase 16 research summary
```

Business/domain logic never depends on UI, database implementation, model provider, or AI framework. Zod is a first-class contract layer across every boundary (enforced by `tests/architecture-boundaries.test.ts`).

## License

MIT — see [LICENSE](LICENSE).
