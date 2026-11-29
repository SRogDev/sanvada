# Integrations — evaluation and seam

**Status:** Iteration 4 of the pivot plan (plan §§8, 11) — done 2026-11-29.
**Plan source:** `docs/plans/sanvada-pivot-social-iteration.md` (§§6, 7, 8, 13).

## Conclusion first

**No external integration is justified for the MVP. Zero are built.**

Every experience type in the plan (§6) and the Social flow (§7.3) is
executable without Sanvada performing any external tool call: the person
acts in the real world, or two people continue via WhatsApp themselves
after mutual acceptance. No provider adapter exists in the codebase —
there is no Composio SDK, no provider dependency, no API key, and no
live call. What exists instead is a provider-independent seam plus a
manual default, so the product works with zero providers configured
(plan §8.3, point 7: "an alternative when Composio is not available").

The specific integrations remain an **open decision** (plan §13) — this
document does not decide them.

## Evaluation: experience by experience

### Inner experiences (plan §6.1)

Guided reflection, values exploration, self-knowledge, pattern
identification, belief review, emotional understanding.

- **External action needed? No.** These happen in conversation with
  Sanvada and in the person's own reflection. Nothing outside the app
  needs to be read, written, booked, or sent.

### Outer experiences (plan §6.1)

Facing a challenge, participating in an activity, presenting an idea,
experimenting with a project, exploring an opportunity, practicing a
capability in a real context.

- **External action needed? No.** The person performs these in the
  real world. Sanvada proposes, the person acts, and the outcome comes
  back as evidence (§6.2 cycle). No step in that loop requires Sanvada
  to execute something in an external system on the person's behalf —
  booking, paying, filing, or posting are not part of any defined
  outer experience.

### Social experiences (plan §§6.1, 7)

Meeting a person, asking for guidance, finding a mentor,
collaborating on a project, participating in a community, building
meaningful relationships — via the §7.3 flow.

- **External action needed? No.** The flow is: Sanvada identifies the
  opportunity → checks it makes sense → presents it with reasons →
  asks authorization → the other person accepts or declines → only
  after mutual acceptance are authorized contact details shared →
  **the people continue their interaction via WhatsApp or another
  permitted external channel, themselves** (§7.3 step 7). There is no
  step where Sanvada must send a message, sync a contact, or call an
  external API. Building a WhatsApp-sending integration would
  contradict the plan: §7.5 forbids internal chat, and §7.4 requires
  explicit consent before any contact detail moves — the human-to-human
  handoff is the design, not a gap waiting for an adapter.

### Mixed experiences (plan §6.1)

Reflection + action + human contact combined (e.g. exploring fear of
presenting, preparing, sharing with someone, reflecting on the result).

- **External action needed? No.** A mixed experience composes the
  three kinds above; none of its parts needs an external execution.

## Candidates considered and set aside

| Candidate | Why it looks plausible | Why it is not built |
| --- | --- | --- |
| Calendar / scheduling (create an event for an experience) | Outer experiences happen at a time and place | No experience type requires Sanvada to book anything; the person schedules it themselves. A reminder is a notification, not an integration. |
| Messaging (send a WhatsApp message for a connection) | Social flow ends in WhatsApp | §7.3 step 7: people continue **themselves**. Sending on their behalf needs authorization machinery the MVP has no use for yet, and §7.5 rules out internal chat. |
| Email (send a message, share a summary) | Sharing outcomes with a mentor | No experience type requires sending email; outcomes are recorded as evidence inside Sanvada. |
| Task / project tools, docs, payments | "Experiment with a project" | No concrete experience names a tool, a document, or a payment. Inventing one to justify an adapter would be building the justification, not the product. |
| Contact / calendar sync | Keeping people and plans in sync | Nothing in the plan asks Sanvada to hold a copy of the person's contacts or calendar. |

## Proposals (not decisions)

If — and only if — a concrete experience type later turns out to be
uncompletable without an external side effect (evidence for this would
come from Iteration 6, first-user validation), these are the first
candidates to revisit, in this order:

1. **Calendar event creation** — only if a real experience ("attend
   X at time T") repeatedly fails because the person never schedules
   it. Would need: one permission scope per calendar action, explicit
   authorization per event, and the same manual fallback.
2. **Email send** — only if a social experience concretely requires
   Sanvada to send something (not merely to suggest sending it).
   Would need the same, plus a clear sender identity.

Neither is approved, scoped, or built here. The specific integrations
stay open (plan §13).

## The seam (what was built)

Provider-independent, following the existing port pattern (the
`ExperienceSelectionModel` port in
`src/application/experience-selection/ports.ts`, implemented in
`src/infrastructure/llm/`):

- **Port** — `IntegrationProvider` in
  `src/application/integrations/ports.ts`: `providerName`,
  `isAvailable()`, `execute(action)`. Contract documented on the
  interface: validate with Zod, never claim `executed` for something
  not done, honor `idempotencyKey`, return `unavailable` instead of
  throwing when the provider is down. Single authorized external
  actions for concrete experiences only — no workflow engine, no
  capability catalog, no universal automation (plan §8.2: Sanvada
  must not become Polygrow).
- **Contracts** — Zod schemas in `src/shared/schemas/integrations.ts`:
  `ExternalAction` (concrete action name + `idempotencyKey` +
  params), `IntegrationResult` (discriminated union: `executed` /
  `requires_manual_action` / `refused` / `unavailable`),
  `IntegrationPermission` (one user, one action, expiry, revocable).
  Wildcard action names (`*`, `example.*`) are rejected by the
  schema — authorization is per-action and explicit, never blanket.
- **Authorization** — domain types + pure logic in
  `src/domains/integrations/`: `grantPermission`,
  `isActionAuthorized` (exact action, same user, not revoked, not
  expired), `revokePermission`. The application gate
  `executeAuthorizedAction` in
  `src/application/integrations/execute-authorized-action.ts` is the
  only path to a provider: without a matching grant it returns
  `refused` and the provider is never called (tested, including a
  call-counting provider).
- **Default** — `ManualIntegrationProvider` in
  `src/infrastructure/integrations/manual.ts`, resolved by
  `resolveIntegrationProvider()`: executes nothing; every authorized
  action returns `requires_manual_action` with instructions for the
  human step, never a fake success. The product works with zero
  providers configured.
- **Boundary** — `tests/architecture-boundaries.test.ts` now also
  checks that the application layer never imports infrastructure
  implementations and that no provider name appears anywhere under
  `src/` (the seam is provider-agnostic by construction, enforced by
  test).

## What is deliberately not here

- No provider SDK or dependency, no API keys, no live calls, no
  network in tests.
- No concrete action names registered — the action vocabulary is
  open (§13); the synthetic names in tests (`example.external_action`)
  are fixtures for the contract shape only.
- No workflow engine, no capability catalog, no automation platform.
- Nothing trained: the only model remains the Experience Selection
  Model.
