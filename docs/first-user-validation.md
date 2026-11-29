# First User Validation — protocol

**Status:** PREPARED. The product is ready for Roger to use as first user.
The validation itself has NOT happened — it is Roger's action afterwards,
and nothing in this document claims otherwise.

**Scope:** pivot plan v1.0 (`docs/plans/sanvada-pivot-social-iteration.md`),
§11 iteration 6. This is product LEARNING, not a scientific demonstration
of efficacy. Observations are reported as observed changes in a Sanvada
user, never as effects of Sanvada (thesis §5, observational-vs-causal
rule). No causal claim may be drawn from this validation.

**What is NOT decided here:** study duration, instruments, and quantitative
success thresholds are open decisions (plan §13). This protocol invents
none of them. The length of the first-use period is undecided — Roger
decides when he has seen enough.

## 1. Setup prerequisites

```bash
cp .env.example .env.local   # fill in only the keys below
npm install --legacy-peer-deps
npm run dev                  # or: npm run build && npm run start
```

### Environment keys

| Key | Needed for first use? |
| --- | --- |
| `AI_GATEWAY_API_KEY` | Yes for real conversation. Without it, `/chat` still runs but answers with a demo responder that says so explicitly ("Soy una compañera de demostración — conecta AI_GATEWAY_API_KEY para una conversación real"). |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | **Not required to run.** Supabase migrations 001–007 are written but NOT applied (blocked on Roger). |
| `SUPERMEMORY_API_KEY` | Not required to run. Semantic retrieval is not the source of truth. |

### Honest limits of the current build — read before using

- **Data does not persist across restarts.** With Supabase not applied,
  the app runs against its fallback/in-memory store. Anything recorded in
  the app (evidence, context, outcomes) is lost when the server restarts.
  The JSONL observation file (§4) is the durable record until Supabase
  is live — keep it outside the running app and back it up.
- **`/experiences` and `/self-map` show demo data.** Until Supabase is
  wired, these pages render clearly labeled demo claims and demo
  experiences (`src/ui/demo.ts`), not Roger's live Human Context. The
  first-use flow works end to end, but what Roger sees there is
  placeholder content, not his own representation.
- **`/chat` without a gateway key is a demo responder** (see above).
  With the key, it uses the provider-abstracted stream behind
  `AI_GATEWAY_API_KEY`.
- No internal chat, feed, or followers exist, and none are needed for
  this validation. Social connections continue over WhatsApp after mutual
  acceptance (plan §7.3); nothing about them is recorded automatically.

## 2. First-use flow — routes to use

| Route | What Roger does there |
| --- | --- |
| `/` | Entry point. |
| `/chat` | Talk with Sanvada. The main daily surface. |
| `/experiences` | See proposed experiences; accept, decline, or complete them. (Demo data until Supabase is wired — see §1.) |
| `/self-map` | See how Sanvada represents him so far; correct it when it is wrong. (Demo data until Supabase is wired — see §1.) |
| `/evolution` | Review how the representation changes over time. |
| `/settings` | Availability for connections and personal controls. |

Verified 2026-11-29: `npm run build` green, all routes above exist
(13 static pages generated).

## 3. Daily / weekly rhythm (cadence, not a fixed duration)

The period length is undecided (plan §13). The rhythm below is a cadence
for however long Roger uses the product as first user.

**Daily — use, don't report:**
- Chat when there is something real to talk about — an aspiration, a
  doubt, a decision, something that happened. No quota, no streak, no
  obligation to open the app.
- Accept, decline, or ignore proposed experiences. Declining is data:
  a refused experience teaches as much as a completed one.
- If an experience is done in real life, note what happened in chat or
  in the observation file (§4). The transfer to real life is the point.

**Weekly — observe, in writing:**
- Answer the 8 questions in §5, one observation record per question
  that has something to say. Skip questions with nothing to observe
  that week — silence is a valid observation, not a gap to fill.
- Review `/self-map`: what is recognizable, what is wrong, what is
  missing. Corrections go in as observations too (question 2).
- Note anything the product did that felt like pressure or obligation
  (question 8). That is the most important signal of this validation.

**End of the period — Roger's call:**
- Roger decides the period is over when he has seen enough. There is
  no numeric threshold to cross and no minimum number of observations.

## 4. How to record an observation

One JSON object per line in a JSONL file. Copy the template:

```
docs/first-user-validation/observations.example.jsonl
```

That file holds one EXAMPLE observation per question — clearly labeled
`EXAMPLE (fictional)`, with a fictional user id. It is not real data.
Do not edit it; copy its shape into a new file for real observations
(e.g. `observations.roger.jsonl`, kept out of git if it holds personal
content — real observation files are Roger's private notes, not repo
content).

**Fields** (contract: `FirstUserObservationSchema` in
`src/shared/schemas/observations.ts`):

| Field | Meaning |
| --- | --- |
| `id` | UUID of this observation record. |
| `userId` | UUID of the person observed (Roger). |
| `question` | One of the 8 ids in §5. |
| `answer` | Free text. The observation itself, in Roger's own words. |
| `observedAt` | ISO datetime when it was observed. |
| `contextNote` | Optional free-text note (where/when it was observed). |

**There is no rating, score, or scale.** The protocol defines none
(plan §13 leaves instruments open). The schema is strict: an object
with a `rating` field is rejected, so nobody invents a scale later.

**Where observations live:** a validated observation is recorded as
Evidence through the EXISTING `createEvidence` mechanism —
`recordObservationAsEvidence` in `src/domains/human-context/logic.ts`
(source type `system_observation`, the observation id as `sourceId`,
question + answer + note in `structuredData`). No second store exists.
Until Supabase is applied, the JSONL file is the durable copy (§1).

## 5. The 8 observation questions (plan §11 iteration 6)

| Id | Question |
| --- | --- |
| `progressive_understanding` | ¿Sanvada comprende progresivamente a la persona? |
| `useful_recognizable_interpretations` | ¿Sus interpretaciones resultan útiles y reconocibles? |
| `unidentified_opportunities` | ¿Detecta oportunidades que la persona no había identificado? |
| `meaningful_experiences` | ¿Propone experiencias que realmente tienen sentido? |
| `reflection_to_action` | ¿Ayuda a pasar de la reflexión a la acción? |
| `valuable_human_connections` | ¿Facilita conexiones humanas valiosas? |
| `remembers_and_adapts` | ¿Recuerda lo que ha ocurrido y adapta su comportamiento? |
| `development_companion_not_obligation` | ¿Se siente como un compañero de desarrollo y no como otra fuente de obligaciones? |

Answer in free text, with a concrete moment when possible ("on Tuesday
it suggested X after I mentioned Y") rather than a general verdict.
A "no" or "not yet" is a complete answer.

## 6. How to read the results

- There is no pass/fail. The output of this validation is the set of
  observation records themselves, read question by question.
- Report what was observed, in Roger's words, per question. Never
  rephrase an observation as "Sanvada caused X" — the correct
  phrasing is "during the period using Sanvada, Roger observed X".
- Patterns across weeks (e.g. interpretations becoming more
  recognizable, or proposals repeating after declines) are worth
  noting as patterns, not as measured effects.
- Anything in §13 that this validation shows a concrete need for —
  e.g. a specific Composio integration (calendar, email), a social
  availability mechanism, or a proactive frequency — is recorded as a
  follow-up decision, not implemented inside this iteration.

## 7. Safety and limits (plan §10, carried over)

Sanvada does not diagnose, does not assign mental-health or personality
scores, does not replace professionals, and must not turn development
into a source of pressure, dependence, or surveillance. If use of the
product ever feels like an obligation, that is question 8 answering
itself — stop, record it, and reconsider the rhythm before continuing.

## 8. What this iteration does not do

- It trains nothing. The only model of our own remains the Experience
  Selection Model (plan §9.7).
- It implements no Composio integration (iteration 4 concluded none is
  justified for the MVP; revisit only on concrete need from §6).
- It adds no internal chat, feed, or followers (plan §7.5).
- It does not apply Supabase migrations, run a GPU job, or claim any
  validation result. Those remain blocked on / awaiting Roger.
