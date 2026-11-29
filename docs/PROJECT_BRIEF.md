# sanvada — Project Brief

> Full project context in one file. Hand this to ANOTHER AI (GPT, etc.) for planning
> and ideation, then bring the refined specs back. Keep this file accurate — it is the handoff doc.
> For the current timeline see `STATUS.md`. For how to work in this repo see `AGENTS.md`.
> Product direction: `docs/plans/sanvada-pivot-social-iteration.md` (plan v1.0, 2026-11-29).

## One-liner
Sanvada is a personalized human-development system for young people 18–25 — a separate product from Polygrow.

## Problem & audience
Young people 18–25 with aspirations, curiosity, and things they want to do with their lives do not need another productivity assistant or generic chatbot; they need something that makes them more capable of being themselves. They need to understand themselves, discover what is holding them back, develop relevant capabilities, find opportunities, and turn aspirations into real experiences.

Concrete obstacles Sanvada addresses (plan §3.3, examples — not a mandatory catalog): fear of rejection and insecurity (starting a business, building relationships), disorganization, inconsistency and frustration (developing projects), fear of being wrong and lack of initiative (seizing opportunities), confidence, communication and networking (growing professionally), pressure/stress and decision-making (taking on responsibilities), uncertainty and inner conflicts (finding one's own path).

The audience is **not** defined by university career or academic needs. The university is a possible access, validation, and distribution channel — not the conceptual center. Sanvada is not a university platform and not an academic tutor.

## Product (what it is / is not)
A personalized human-development system: longitudinal Human Context + experiences + human connections. Conversation is a means, human development is the purpose, real life is where it must show up.

- **Inner world ⇄ outer world:** Human Context is the longitudinal, structured, evolving, revisable representation of the person's inner world (identity, emotions, beliefs, values, aspirations, capabilities, conflicts, uncertainties). Experiences, actions, and relationships are the outer world. The loop is continuous: what we live transforms how we understand ourselves, and what we discover about ourselves transforms how we live.
- **Guiding principle:** increase the person's capacity to act in the real world, not their dependence on Sanvada. Reflection and self-knowledge can be valuable in themselves; action is fundamental but never a permanent obligation.
- **Real-life transfer:** experiences (inner, outer, social, mixed) must be able to produce results outside the app and feed back into Human Context. Completing an experience does not by itself prove a capability was developed.
- It is **NOT** a generic chatbot, academic tutor, productivity app, mental-health/diagnosis app, traditional social network, course platform, or universal skill catalog. It does not assume everyone wants the same goals.

The technical thesis track continues inside this definition: the pipeline that turns interaction into a calibrated, versioned model of a person, measured by the Understanding Quotient (UQ — hit@1/MRR on held-out decisions, normalized by the user's own test–retest self-agreement), and exposed as API v1 (`/ingest`, `/understand`, `/select`). The app is the development system itself, not a demo vehicle for an API. The thesis itself (problem, question, objectives — plan §9) is **not** rewritten until Iteration 5.

## Key decisions (locked)
- Stack: Next.js + Vercel AI Elements + AI SDK + AI Gateway + Supabase + Supermemory.
- The app MVP intentionally avoids Python, FastAPI, LangGraph, and a VPS — those live only in the research track.
- Research LLM work in Python/Unsloth is separate from the app.
- The only model of our own to be trained for the thesis is the Experience Selection Model. No Human Context Model is added (plan §9.7).

## Stack
Next.js 16, Vercel AI Elements, AI SDK, AI Gateway, Supabase (Postgres + Auth + RLS), Supermemory.

## Business model
Not locked yet.

## Pivot status (2026-11-29)
- **Iteration 1 — Product Pivot: done** (docs only). Definition, ICP, problem, inner/outer-world framing, and real-life transfer documented here, in README.md, and in `docs/UNDERSTANDING.md` §1/§6.
- **Iterations 2–6 not started:** 2 Social Foundation, 3 Proactive Development, 4 Composio Integration Foundation, 5 Thesis Alignment, 6 First User Validation (founder as first user). Nothing in those iterations is designed, built, measured, or validated yet.

## Open questions
- Supabase project setup is the current blocker (on Roger).
- Monetization and positioning vs. Polygrow still open.
- **Explicitly OPEN (plan §13 — do not treat as decided):** the social matching algorithm; compatibility criteria and weights; proactivity frequency and conditions; the definitive social-availability mechanism; specific Composio integrations; the exact scope of the social prototype; experimental instruments and duration; quantitative success thresholds; the definitive thesis title and structure.
