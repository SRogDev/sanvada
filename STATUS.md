# STATUS — sanvada

> Single source of truth for where this project stands. Last updated: 2026-11-29.
> Read this before starting work. Update it in the same PR when reality changes.

## Done
- 2026-09-27 — Fases 0–16 done: SCREAM app, Supabase migrations 001–007, Human Context, Memory, Mind, Companion, Development, Experiences, Sentient UI, research infra, benchmark harness, QLoRA prep, production selection model, A/B evaluation, hardening, thesis.
- 2026-10-06 — **Thesis reframed** (`docs/UNDERSTANDING.md`): Sanvada is a thesis + future API on *machine understanding of the human user*, not a consumer app. UQ metric (hit@1/MRR normalized by test–retest self-agreement), sin/con API protocol, related-work survey (no "user understanding API" exists commercially — gap confirmed).
- 2026-10-06 — **API v1** (`POST /api/v1/ingest`, `/understand`, `/select`): key auth, rate limit, Zod validation, TS client (`src/api-client/`), integration guide (`docs/API.md`). In-memory store behind port; heuristic v0 behind contracts. 82/82 vitest, build green.
- 2026-10-06 — **Training spec frozen** (`research/training/SELECTION_MODEL_TRAINING.md`): 3-tier data plan, QLoRA recipe, by-user splits, calibration (Brier/ECE), acceptance criteria, GPU runbook. Not executed — pending GPU.
- 2026-10-06 — **Real benchmark Tier 1 (LaMP-2)**: adapter `research/src/sanvada_research/lamp2.py` (user-based split, 326 train / 50 test users, zero overlap verified); baselines on 50 real users — profile-frequency hit@1 **0.300** / MRR 0.500 / ECE 0.139 vs global-majority hit@1 0.080 (per-user info = 3.75×). SFT data built: 17.4k train / 2k val / 2.4k test (by user, ≤100/user). Real Unsloth loop in `train.py` (assistant-only masking via DataCollatorForCompletionOnlyLM); calibration (Brier/ECE) in `evaluation.py`. 39/39 pytest.
- 2026-11-29 — **Pivot Iteration 1 (Product Pivot) done** (docs only): Sanvada redefined as a personalized human-development system for 18–25s — definition, ICP, problem/obstacles, inner-world ⇄ outer-world (Human Context) framing, and real-life transfer — in README.md, `docs/PROJECT_BRIEF.md`, and `docs/UNDERSTANDING.md` §1/§6. Plan file `docs/plans/sanvada-pivot-social-iteration.md` (v1.0, transcribed from Roger's Word doc) committed. No code, schema, or app change; nothing about the pivot is built, measured, or validated yet.
- 2026-11-29 — **Pivot Iteration 2 (Social Foundation) done**: connection domain (`src/domains/connections/`, Zod schemas in `src/shared/schemas/connections.ts`) — motives (§7.2), mutual-acceptance state machine (§7.3), consent-gated contact exchange + availability flags + no-insistence re-proposal rule (§7.4), outcomes recorded as Evidence via the existing mechanism (§11). Compatibility ranking explicitly refused (criteria/weights open, §13). No chat, feed, or followers. 94/94 vitest (12 new), typecheck clean, lint adds zero new issues.
- 2026-11-29 — **Pivot Iteration 3 (Proactive Development) done**: Development Agent aligned with the new orientation, agent logic only (no UI) — opportunity detection (`detectOpportunities`: unmatched aspirations, stagnation, patterns worth exploring) over Human Context claims, experience history, and caller-supplied stagnation thresholds; proactive initiative (`DevelopmentAgent.initiateProposals`: silence when nothing genuine, duplicates skipped, caller-supplied budget); proposals as hypothesis-framed invitations with mandatory aspiration + context linkage, refusing certainty/commands and re-proposals without a new explicit reason (incl. same connection motive to same person, reusing Iteration 2 motives); outcomes recorded as Evidence via the existing mechanism for adaptation. Frequency/cooldowns/thresholds remain open (plan §13) — caller-supplied parameters, no invented defaults. 125/125 vitest (31 new), typecheck clean, lint adds zero new issues.
- 2026-11-29 — **Pivot Iteration 4 (Composio Integration Foundation) done**: evaluation (`docs/integrations.md`) + provider-independent seam, no live provider. Honest evaluation outcome: **no external integration is justified for the MVP** — inner, outer, social (§7.3: people continue via WhatsApp themselves), and mixed experiences all execute without any external tool call, so no provider adapter was built and no use case invented. Built: `IntegrationProvider` port (`src/application/integrations/ports.ts`, same pattern as the selection-model port) with Zod contracts (`src/shared/schemas/integrations.ts`); granular per-action authorization as domain types + pure logic (`src/domains/integrations/` — exact action, same user, not revoked, not expired; wildcards rejected; no matching grant → refused, provider never called); `ManualIntegrationProvider` default (`src/infrastructure/integrations/`) returning `requires_manual_action` with instructions, never a fake success — the product works with zero providers configured. No provider SDK, keys, or live calls; no provider name under `src/` (boundary test). Specific integrations stay open (plan §13); calendar creation and email send listed as proposals to revisit only if first-user validation shows a concrete need. 142/142 vitest (17 new), typecheck clean, lint adds zero new issues.

- 2026-11-29 — **Pivot Iteration 5 (Thesis Alignment) done** (docs only): `docs/thesis/thesis.md` rewritten to the new orientation (plan §9) — provisional title labeled PROVISIONAL (§9.1); problem, research question, general objective (§9.2–§9.4); evaluation dimensions A (human understanding), B (experience selection), C (real-life transfer) with variables and indicators (§9.5), observational vs causal explicitly distinguished; technical components (§9.6), model scope (§9.7: only the Experience Selection Model trained, no Human Context Model), social scope (§9.8: bounded prototype possible, not a social-network investigation, depth TBD), safety/limits (§10). `docs/UNDERSTANDING.md` §§8–10 updated to match (research questions per dimension, roadmap, honest limitations); UQ metric and sin/con API protocol kept as the technical core of dimension B; pipeline (§3) and related-work survey (§7) untouched. Experience Selection Model work mapped to dimensions B and C: exists (LaMP-2 Tier-1 hit@1 0.300 / MRR 0.500 / ECE 0.139; frozen QLoRA spec; harness hit@1/MRR/Brier/ECE) vs pending (GPU run, calibration reporting, dimensions A/C indicators — protocol, not results). No thresholds, instruments, study duration, or results invented (TBD/open per plan §13). README thesis section + STATUS updated in the same PR. 142/142 vitest, 47/47 pytest, typecheck clean, lint adds zero new issues.

- 2026-11-29 — **Pivot Iteration 6 (First User Validation) PREPARED:**
  protocol (`docs/first-user-validation.md` — setup prerequisites with
  honest limits stated plainly: Supabase migrations 001–007 still not
  applied, so data lives in the fallback store and does not persist
  across restarts; `AI_GATEWAY_API_KEY` needed for real chat, otherwise
  a demo responder; `/experiences` and `/self-map` still show labeled
  demo data), daily/weekly rhythm for the first-use period (period
  length undecided, plan §13), the 8 observation questions from plan
  §11, and structured observation records: Zod schema
  (`src/shared/schemas/observations.ts` — free text, no rating scale,
  strict so a `rating` field is rejected), fictional JSONL example
  template (`docs/first-user-validation/observations.example.jsonl`,
  one EXAMPLE per question), and a tested mapping
  (`recordObservationAsEvidence` in `src/domains/human-context/logic.ts`)
  that records observations as Evidence through the existing
  `createEvidence` mechanism — no second store. Build green, all
  first-use routes (`/chat`, `/experiences`, `/self-map`, `/evolution`)
  verified present. Nothing trained (only the Experience Selection
  Model, plan §9.7); no Composio implementation; no internal chat/feed/
  followers; no causal claims (observations reported as observed, never
  as effects of Sanvada). **Prepared, not validated: the validation
  itself awaits Roger using the product.** 153/153 vitest (11 new),
  typecheck clean, lint adds zero new issues.
- 2026-11-29 — **Pivot + Social Iteration complete (all 6 iterations).**
  Open items remaining are plan §13, unchanged: social matching
  algorithm and compatibility criteria/weights; proactive frequency
  and conditions; definitive social availability mechanism; specific
  Composio integrations; exact social prototype scope; experimental
  instruments and study duration; quantitative success thresholds;
  definitive thesis title and structure (subject to the new academic
  order).

## In progress / blocked
- Blocked on Roger: Supabase project + apply migrations 001–007 + 2-user isolation test + `supabase gen types`.
- Blocked on GPU worker: benchmark harness run (Qwen3-4B vs Llama-3.2-3B vs Phi-4-mini) + fine-tuning run per training spec.
- Pending: calibration reporting (Brier/ECE) in the evaluation harness; paper draft "The Understanding Quotient".

## Next
- **First User Validation (the use itself):** Roger as first user, following `docs/first-user-validation.md`; observations recorded per the protocol. A product-learning experience, not a scientific demonstration of efficacy.
- External builder pilot of the sin/con API protocol on their own held-out decisions (the sales demo).
- Paper draft once Tier 1 (LaMP-2) numbers exist.
