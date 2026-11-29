# Sanvada: design and implementation of a personalized human-development system

**Thesis — aligned to the Pivot + Social Iteration (plan v1.0, 2026-11-29), Iteration 5**

> **Title (PROVISIONAL):** *Design and implementation of an intelligent
> personalized human-development system based on longitudinal modeling of
> human context and adaptive selection of experiences.*
>
> The title is **provisional** and must be adjusted to the formal
> requirements of the new academic thesis order (plan §13: the definitive
> title and structure are open, subject to that order).

This document replaces the Phase 16 thesis summary (2026-09-27). That
summary framed Sanvada as a companion whose research question was
whether a small specialized model could select experiences better than a
general LLM. The product orientation has changed since then (plan §§1–2):
Sanvada is now a **personalized human-development system** for young
people 18–25, and the thesis must reflect the technical problem that
system actually poses — understanding a person longitudinally, selecting
experiences from that understanding, and observing whether the
experiences transfer to real life. The selection-model work is not
removed; it is placed inside that larger evaluation (see §7).

Source of truth for the orientation: `docs/plans/sanvada-pivot-social-iteration.md`
(plan v1.0, transcribed from Roger's Word document, 2026-11-29). Do not
rewrite the plan file; this document implements its §9 and §10.

## 1. Problem

Conversational systems can generate advice and recommendations from
limited contextual information, but they struggle to maintain a
**longitudinal, structured, and revisable representation of a person**
and to use it to select **personalized experiences whose outcomes can be
observed in real life** (plan §9.2).

Three gaps compound into one problem:

1. **Representation.** A chat transcript is not a model of a person.
   What a system "knows" about someone is usually implicit in prompt
   history: unversioned, unrevisable, unable to hold contradictions or
   uncertainty, and lost or silently rewritten as the conversation
   moves on.
2. **Selection.** Recommendations are typically produced from the
   immediate turn, not from a longitudinal understanding of the
   person's aspirations, capabilities, conflicts, and history — so
   they cannot be systematically better for *this* person than for
   anyone else.
3. **Transfer.** Even when an experience is accepted, there is usually
   no record of whether it was executed, what happened outside the
   application, what was learned, or whether anything changed — so
   "development" is asserted, never observed.

Sanvada proposes an architecture that integrates longitudinal human
understanding, personalized decision-making, and evaluation of
experiences (plan §9.2). The thesis contribution is that integrated
system and its evaluation — not a single model, and not a clinical
psychology investigation (see §8).

## 2. Research question

> **To what extent can an intelligent system that builds and updates a
> longitudinal representation of a person's human context use it to
> select personalized experiences, relevant to their aspirations and
> needs, that contribute to producing observable changes in their
> everyday life?** (plan §9.3)

## 3. General objective

> **To design, implement, and evaluate an intelligent personalized
> human-development system that longitudinally models the human context
> of young people aged 18 to 25 and uses that representation to select
> adaptive experiences, evaluating their relevance, execution, and
> transfer to real-life situations.** (plan §9.4, provisional)

The objective has three verbs that must all be demonstrated, not just
claimed: **design** (the architecture exists and is coherent),
**implement** (the system runs), and **evaluate** (the three dimensions
in §4 are measured with the protocol in §5).

### Scope of the population

The system is designed for young people **18–25** with aspirations,
curiosity, and things they want to do with their lives, personally and
professionally (plan §3). The audience is **not** defined by university
career or academic needs; the university is a possible access,
validation, and distribution channel, not the conceptual center of the
product. Sanvada is not a university platform, not an academic tutor,
not a productivity app, not a mental-health/diagnosis app, not a
traditional social network, and not a course platform (plan §2).

## 4. Evaluation dimensions, variables, and indicators

The evaluation is organized in three dimensions (plan §9.5). For each
dimension this section states **what** will be measured and **how** —
the protocol, not results. No quantitative success threshold, no
experimental instrument, and no study duration is fixed here: all three
are **open** (plan §13) and are marked **TBD** wherever they would
otherwise appear. Nothing in this section is a result; anything
unmeasured is labeled protocol or pending.

### A. Human understanding

*Does the system build a useful and sufficiently faithful representation
of the person?*

| Indicator (plan §9.5 A) | What it means | How it is observed (protocol) |
|---|---|---|
| Perceived fidelity | The person recognizes themselves in the representation | User judgment on the representation shown to them; instrument TBD |
| Representation consistency | The representation does not contradict itself without reason | Audit of claims and their versions over time |
| Updating capacity | New evidence changes the representation | Cases where evidence supersedes or revises a claim, recorded in the versioned claim history |
| Uncertainty and contradiction handling | Uncertainty is represented, contradictions are preserved rather than artificially resolved | Inspection of claims carrying confidence/uncertainty and of coexisting contradictory claims |
| Interpretation quality | The system's interpretations are useful and recognizable | User judgment on interpretations presented; instrument TBD |
| Evolution with new evidence | The representation changes as evidence accumulates | Longitudinal comparison of the claim set before/after new evidence |

Dimension A is **protocol, not results**: none of these indicators has
been measured yet. Human Context as implemented today (versioned
claims with confidence scores, Postgres as source of truth — see §6)
is the *instrument* that makes measuring them possible; it is not
evidence that the system understands anyone well.

### B. Experience selection

*Does the system select appropriate experiences?*

| Indicator (plan §9.5 B) | What it means | How it is observed (protocol) |
|---|---|---|
| Relevance to aspirations | The experience connects to what the person wants | User judgment; linkage of the proposed experience to stated aspirations (the Development Agent already requires this linkage) |
| Contextual fit | The experience fits the person's situation, capabilities, and constraints | Recorded rationale against Human Context at selection time |
| Viability | The experience can actually be done | Whether the proposed experience was executable as stated |
| Perceived value | The person finds the experience worthwhile | User judgment after proposal and after execution; instrument TBD |
| Challenge adequacy | The experience is neither trivial nor overwhelming | User judgment relative to capability; instrument TBD |
| Preference vs alternatives | The person prefers the selected experience over alternatives | Choice among candidates — this is exactly what hit@1/MRR measure (see §7) |
| Personalization quality | The selection is better *for this person* than a generic one | Δ against a non-personalized baseline on the same candidates (the sin/con protocol, `docs/UNDERSTANDING.md` §4) |

Dimension B is the dimension with **existing measured evidence** — but
only for its technical core (preference vs alternatives and
personalization quality on a proxy task). See §7 for what exists and
what does not.

### C. Real-life transfer

*Are experiences executed and do they produce relevant results?*

| Indicator (plan §9.5 C) | What it means | How it is observed (protocol) |
|---|---|---|
| Acceptance rate | Proposed experiences the person accepts | Accepted / proposed, from the Evidence record |
| Execution rate | Accepted experiences actually carried out | Executed / accepted, from reported outcomes |
| External-action evidence | Observable action outside the application | Evidence records of actions taken in the real world (not in-app completion alone) |
| Identified learnings | What the person says they learned | Post-experience reports recorded as Evidence |
| Perceived capability change | The person reports a change in what they can do | User judgment over time; instrument TBD |
| Behavior evolution | Observable behavior changes | Longitudinal evidence, compared against earlier behavior |
| Persistence | Results last beyond the experience itself | Follow-up observation after a delay; duration TBD |
| Later adaptation | The system adapts subsequent proposals from outcomes | Whether outcomes recorded as Evidence change later selections |

Completing an experience does **not** by itself demonstrate that a
person developed a capability. The evaluation must avoid that inference
(plan §6.3).

Dimension C is **protocol, not results**: no transfer indicator has
been measured yet. Acceptance and execution rates are defined here so
that first-user validation (Iteration 6) can start collecting them;
until then they are empty, not zero.

### Observational vs causal results

**Observational results must be distinguished from causal ones.**
Observing that a person improved after using Sanvada does not show that
Sanvada caused the improvement. **Attributing improvements to Sanvada
requires an appropriate evaluation design** (plan §9.5) — for example a
comparison against a baseline or control condition, defined when the
study is designed. Until such a design exists and is executed, any
positive change observed in a user is reported as an *observed change
in a Sanvada user*, never as an *effect of Sanvada*. The experimental
instruments and study duration that would support a causal claim are
open (plan §13).

## 5. Evaluation protocol (what and how; thresholds TBD)

The protocol defines **what** will be measured and **how**, in this
order:

1. **Dimension A (understanding):** representation audit (claim
   history, versioning, uncertainty, contradictions) plus user
   judgment of fidelity and interpretation quality. Instrument TBD.
2. **Dimension B (selection):** held-out choice protocol — the system
   ranks N candidates for a user; the user's actual choice is the
   ground truth; report hit@1, MRR, and calibration (Brier score,
   ECE), with the Understanding Quotient (UQ) normalization when the
   user's test–retest self-agreement ceiling has been measured (see
   `docs/UNDERSTANDING.md` §2). The comparison is always
   *sin/con*: the same held-out decisions ranked with and without the
   Sanvada pipeline (`docs/UNDERSTANDING.md` §4). The frozen training
   spec (`research/training/SELECTION_MODEL_TRAINING.md`) fixes the
   acceptance criteria for the selection model itself; those criteria
   are a subset of this protocol, not a replacement for it.
3. **Dimension C (transfer):** longitudinal follow-up of proposed →
   accepted → executed → outcome → learning, recorded as Evidence,
   with persistence observed after a delay. Duration TBD.

**Explicitly open (plan §13) — do not treat as decided:**

- Quantitative success thresholds for any dimension: **TBD**.
- Experimental instruments (questionnaires, interview guides, rating
  scales) for the user-judgment indicators: **TBD**.
- Study duration, sample size, and recruitment: **TBD**.
- The definitive thesis title and structure, subject to the new
  academic thesis order: **open**.

## 6. Technical components

The architecture keeps the separation of domain, application,
infrastructure, and interface (plan §9.6):

- **Domain:** immutable facts about the person — claims, objectives,
  experiences, memory, agent runs. No forbidden dependencies in the
  domain layer (verified by a boundary test).
- **Application:** Mind (routing, safety gate, observability),
  Companion (streaming conversation with Human Context recovery),
  Development (recommend → accept → attempt → report → evidence,
  plus proactive initiation since Iteration 3), Experience Selection
  (`ExperienceSelectionModel` interface), Connections (mutual-
  acceptance proposals since Iteration 2), Integrations (provider-
  independent seam since Iteration 4).
- **Infrastructure:** Supabase (7 migrations, RLS per `auth.uid`),
  AI Gateway for general LLM calls, SSE streaming.
- **Interface:** Biomimetic/Organic 2.0 — calm, breathing,
  dark-mode-first.

Three architectural decisions are first-class and unchanged by the
pivot (plan §9.6):

- **Zod as a first-class contract layer** — validating contracts,
  inputs, structured outputs, and relevant data at every boundary.
- **Postgres as the source of truth** for Human Context and all durable
  state.
- **Supermemory as semantic retrieval only — never the source of truth
  for Human Context.** Anything Supermemory returns must be
  reconcilable with Postgres; a retrieval miss or a stale embedding
  can never silently rewrite what the system believes about a person.

The single most important architectural decision remains: **the
production selection model must stay behind the
`ExperienceSelectionModel` contract**. Heuristic, gateway LLM, and
(later) fine-tuned Qwen are interchangeable implementations. Nothing in
the product depends on which model is selected — the benchmark decides,
not the code.

## 7. The Experience Selection Model work, placed in the integral evaluation

### 7.1. What the selection-model research is — and where it sits

The Experience Selection Model is the technical core of **dimension B**
(selection): it is the component that turns Human Context into a ranked
choice among candidate experiences. Its metrics — hit@1, MRR, Brier
score, ECE, and the UQ normalization — are the measurable core of the
"preference vs alternatives" and "personalization quality" indicators
in §4 B, and the sin/con API protocol (`docs/UNDERSTANDING.md` §4) is
the method by which the personalized selection is compared against a
non-personalized baseline on the same held-out decisions.

The model also touches **dimension C** (transfer) only indirectly: a
better selection should lead to higher acceptance and execution rates,
but selection accuracy is **not** transfer evidence. A model can rank
perfectly and still produce zero real-life change; dimensions B and C
are measured separately for exactly that reason.

### 7.2. What exists (measured)

| Claim | Status | Evidence |
|---|---|---|
| Architecture compiles, all layers wired | ✅ verified | 142/142 vitest (22 files), typecheck clean, `npm run build` green (verified 2026-11-29) |
| Selection contract + heuristic baseline | ✅ verified | deterministic hash; heuristic is the must-be-beaten bar behind the contract |
| Production model behind contract | ✅ verified | gateway model validates every output against schema |
| Research pipeline reproducible | ✅ verified | 47/47 pytest, versioned dataset schema (`selection-example/v1`), append-only experiment tracking |
| A/B/experimental comparison math | ✅ verified (math) | tested with stubs in `research/src/sanvada_research/evaluation.py` (hit@1/MRR/Brier/ECE); real rank functions pending |
| LaMP-2 Tier-1 baselines (real users, proxy task) | ✅ measured 2026-10-06 | n=50 held-out users, user-based split (326 train / 50 test, zero overlap): profile-frequency hit@1 **0.300** / MRR **0.500** / Brier 0.787 / ECE **0.139** vs global-majority hit@1 0.080. Per-user information alone is worth 3.75× hit@1. Report: `research/benchmarks/lamp2-tier1-report.json` |
| QLoRA training spec | ✅ frozen | `research/training/SELECTION_MODEL_TRAINING.md` — recipe (r=16, alpha=32, lr=2e-4, 2 epochs, seed 7), assistant-only loss masking, by-user splits, calibration via temperature scaling, acceptance criteria. **Do not change it.** |

### 7.3. What is pending (protocol, not results)

- **GPU run:** no model has been trained or benchmarked on a GPU in
  this environment; no weights exist. The benchmark harness is ready
  and the candidates are registered (Qwen3-4B vs Llama-3.2-3B vs
  Phi-4-mini); the run is blocked on a GPU worker.
- **Calibration reporting in the harness:** Brier/ECE are implemented
  in `evaluation.py` and reported by the Tier-1 baseline, but
  calibration reporting for the fine-tuned model is pending the GPU
  run (temperature scaling is specified in the frozen spec, §5 step 6).
- **Dimension A indicators:** not measured — protocol only (§4 A).
  No fidelity, consistency, or updating number exists.
- **Dimension C indicators:** not measured — protocol only (§4 C).
  No acceptance, execution, or transfer number exists.
- **Test–retest ceiling for UQ:** unmeasured per deployment; until it
  is measured, raw hit@1/MRR are reported and UQ is marked estimated
  (`docs/UNDERSTANDING.md` §10).
- **Tier 2 (real builder decisions):** no data yet; the minimum for a
  thesis claim is 200 held-out decisions across ≥20 users (frozen
  spec §2). Below that, only Tier 1 is reported.

### 7.4. Model scope (plan §9.7)

**The only model of our own to be trained is the Experience Selection
Model. There is NO Human Context Model as a second research model.**

Human Context is a structured architecture (versioned claims,
confidence scores, Postgres as source of truth, Supermemory as
retrieval) that can use external models without depending on them. It
is not a model to be trained, and the thesis does not claim a learned
user model as a second contribution.

## 8. Social scope (plan §9.8)

Social Sanvada is part of the product vision and of the conceptual
architecture. Connections are a **type of experience**: a human
connection can be the most adequate experience for a person at a given
moment, and connection recommendations are evaluated under the same
three dimensions as any other experience (relevance, fit, acceptance,
execution, outcome, learning).

The thesis **may** include a **bounded prototype** of connection
recommendations and study its viability. That is explicitly:

- **NOT** an independent social-network investigation;
- **NOT** a full social platform (no internal chat, no feed, no
  followers — as established in Iterations 2–4);
- **NOT** a second thesis on matching algorithms — the concrete
  social-matching algorithm and compatibility criteria/weights are
  open (plan §13), and the connection domain deliberately refuses to
  rank candidates instead of faking a score.

The depth of the social prototype in the thesis will be determined by
the new academic thesis order and the resources available — that
decision is **open**, not made here.

## 9. Safety and limits (plan §10)

The standing safety principles are carried over unchanged:

- Sanvada performs **no psychological diagnosis**.
- Sanvada assigns **no global mental-health or personality scores**.
- Sanvada **never substitutes professionals** or specialized care; it
  must recognize situations in which referral to professionals is
  appropriate.
- Sanvada must **not impose interpretations** about a person's
  identity. Hypotheses of the system are presented as hypotheses,
  never as truths about the person.
- The **user controls their representation**: they can know and
  control what Sanvada believes about them; historical interpretations
  are versioned, never silently erased.
- **External actions require authorization.** Proactivity serves the
  person; it never imposes objectives, applies continuous pressure, or
  turns development into permanent productivity.
- **Social connections require mutual consent.** No contact data is
  shared without explicit consent from both sides; rejection is
  respected without insistence.
- Human development must **not become a source of pressure,
  dependence, or surveillance**. The guiding principle stands:
  Sanvada must increase a person's capacity to act in the real world,
  not their dependence on Sanvada.

This thesis is **not clinical psychology research**. Nothing in the
evaluation diagnoses, treats, or scores mental health.

## 10. Honest limitations

- No selection model was trained or benchmarked here — there is no GPU
  in this environment and no weights were downloaded. Every "pending"
  in §7.3 is real pending work, not a euphemism.
- Dimensions A and C have a defined protocol and no measurements yet.
  The thesis currently has measured evidence for one part of one
  dimension (B, on a proxy task, Tier 1).
- Demo data in the UI is clearly labeled; it is not a product claim.
- The rate limiter is in-memory: correct for one server, must move to
  Redis for multi-instance.
- Supabase migrations are written and parsed but not yet applied to a
  live project (Roger creates it).
- The fine-tuned model may fail its acceptance criteria; a negative
  result with clean methodology is still a thesis result (frozen
  spec §8).

## 11. Conclusion

Sanvada's contribution is an architecture — and its evaluation — where
a longitudinal, structured, revisable representation of a person drives
the selection of experiences, and where those experiences are judged
not by whether they were accepted in a chat, but by whether they were
executed and produced observable results in real life. The selection
model inside that architecture is replaceable, benchmarked, and
contract-bound; the understanding it draws on is versioned,
confidence-scored, and recoverable; and the evaluation distinguishes
what was observed from what was caused. The benchmark harness is armed
and the evaluation protocol is defined; the moment a GPU worker runs
the training and the first user (Iteration 6) starts living with the
system, the thesis gets its evidence — dimension by dimension, with
thresholds to be fixed by the study design, not assumed here.
