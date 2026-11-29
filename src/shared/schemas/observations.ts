import { z } from "zod";

// First User Validation (pivot plan §11, iteration 6): contracts for
// structured observation records. Zod is a first-class contract layer;
// every boundary validates against these schemas.
//
// The 8 questions are the plan's own words (§11 iteration 6). Observations
// are free text: the protocol defines NO rating scale (plan §13 leaves
// instruments open), so the schema is strict — a `rating` field is
// rejected rather than silently dropped, so nobody invents a scale later.
// Nothing here claims causal effects: an observation records what the
// first user observed, never an effect of Sanvada (thesis §5
// observational-vs-causal rule).

export const ObservationQuestionSchema = z.enum([
  "progressive_understanding",
  "useful_recognizable_interpretations",
  "unidentified_opportunities",
  "meaningful_experiences",
  "reflection_to_action",
  "valuable_human_connections",
  "remembers_and_adapts",
  "development_companion_not_obligation",
]);

export type ObservationQuestion = z.infer<typeof ObservationQuestionSchema>;

/** The plan's 8 questions, verbatim from §11 iteration 6. */
export const OBSERVATION_QUESTIONS: Record<ObservationQuestion, string> = {
  progressive_understanding: "¿Sanvada comprende progresivamente a la persona?",
  useful_recognizable_interpretations:
    "¿Sus interpretaciones resultan útiles y reconocibles?",
  unidentified_opportunities:
    "¿Detecta oportunidades que la persona no había identificado?",
  meaningful_experiences: "¿Propone experiencias que realmente tienen sentido?",
  reflection_to_action: "¿Ayuda a pasar de la reflexión a la acción?",
  valuable_human_connections: "¿Facilita conexiones humanas valiosas?",
  remembers_and_adapts:
    "¿Recuerda lo que ha ocurrido y adapta su comportamiento?",
  development_companion_not_obligation:
    "¿Se siente como un compañero de desarrollo y no como otra fuente de obligaciones?",
};

export const FirstUserObservationSchema = z
  .object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    question: ObservationQuestionSchema,
    answer: z.string().trim().min(1),
    observedAt: z.string().datetime(),
    // Optional structured note (e.g. where/when it was observed). Free
    // text only — no score, no rating, no threshold.
    contextNote: z.string().trim().min(1).optional(),
  })
  .strict();

export type FirstUserObservation = z.infer<typeof FirstUserObservationSchema>;
