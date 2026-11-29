import { z } from "zod";
import { ConnectionMotiveSchema } from "./connections";

// Proactive Development (pivot plan §§5, 11, iteration 3): contracts for
// opportunities and proactive proposals. Zod is a first-class contract
// layer; every boundary validates against these schemas.
// Frequency, cooldowns and stagnation thresholds are OPEN decisions
// (plan §13): limits are caller-supplied parameters with NO defaults —
// nothing here invents a number for them.

// Plan §11 iteration 3: what the agent observed and why it is acting now.
export const OpportunityKindSchema = z.enum([
  "unmatched_aspiration",
  "stagnation",
  "pattern_worth_exploring",
]);

export const DevelopmentOpportunitySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  kind: OpportunityKindSchema,
  observed: z.string().trim().min(1),
  aspirationClaimIds: z.array(z.string().uuid()),
  contextClaimIds: z.array(z.string().uuid()),
  whyNow: z.string().trim().min(1),
  createdAt: z.string(),
});

export const ExperienceKindSchema = z.enum([
  "inner",
  "outer",
  "social",
  "mixed",
]);

export const ProactiveProposalStatusSchema = z.enum([
  "proposed",
  "accepted",
  "declined",
  "expired",
]);

// Plan §5.2: a proposal is a hypothesis about the person, never a
// certainty. The literal type makes a "certain" proposal unrepresentable.
export const ProactiveCertaintySchema = z.literal("hypothesis");

export const ProactiveProposalSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  opportunityId: z.string().uuid(),
  experienceKind: ExperienceKindSchema,
  experienceId: z.string().uuid().nullable(),
  candidateId: z.string().uuid().nullable(),
  motive: ConnectionMotiveSchema.nullable(),
  rationale: z.string().trim().min(1),
  certainty: ProactiveCertaintySchema,
  aspirationClaimIds: z.array(z.string().uuid()).min(1),
  contextClaimIds: z.array(z.string().uuid()).min(1),
  status: ProactiveProposalStatusSchema,
  createdAt: z.string(),
  decidedAt: z.string().nullable(),
});

// Plan §13: frequency is undecided. The caller supplies the maximum
// number of proposals for this initiative run; there is no default.
// cooldownMs is optional and, when present, also caller-supplied.
export const ProactiveLimitsSchema = z.object({
  maxProposals: z.number().int().min(0),
  cooldownMs: z.number().int().positive().optional(),
});

// Plan §13: the mechanism (what counts as stagnation) is defined in the
// domain; the numeric thresholds are caller-supplied, with no defaults.
export const StagnationThresholdsSchema = z.object({
  stagnationDays: z.number().positive(),
  repeatedAspirationMinMentions: z.number().int().min(1),
});

export type OpportunityKind = z.infer<typeof OpportunityKindSchema>;
export type DevelopmentOpportunityInput = z.infer<
  typeof DevelopmentOpportunitySchema
>;
export type ExperienceKind = z.infer<typeof ExperienceKindSchema>;
export type ProactiveProposalInput = z.infer<typeof ProactiveProposalSchema>;
export type ProactiveLimits = z.infer<typeof ProactiveLimitsSchema>;
export type StagnationThresholds = z.infer<typeof StagnationThresholdsSchema>;
