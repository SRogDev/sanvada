import { z } from "zod";

// Social Sanvada (pivot plan §§7, 11, iteration 2): connection contracts.
// Zod is a first-class contract layer (PLAN §5); every boundary validates
// against these schemas before a proposal becomes a record.

// Plan §7.2: motives are an initial design classification, NOT a
// definitive algorithm. The closed enum only bounds the vocabulary.
export const ConnectionMotiveSchema = z.enum([
  "learning",
  "mentorship",
  "collaboration",
  "community",
  "human_support",
]);

export const ConnectionStatusSchema = z.enum([
  "proposed",
  "awaiting_other",
  "accepted",
  "declined",
]);

export const ConnectionProposalSchema = z.object({
  id: z.string().uuid(),
  proposerId: z.string().uuid(),
  candidateId: z.string().uuid(),
  motive: ConnectionMotiveSchema,
  rationale: z.string().trim().min(1),
  status: ConnectionStatusSchema,
  createdAt: z.string(),
  decidedAt: z.string().nullable(),
});

export const ConnectionSchema = z.object({
  id: z.string().uuid(),
  proposalId: z.string().uuid(),
  userAId: z.string().uuid(),
  userBId: z.string().uuid(),
  motive: ConnectionMotiveSchema,
  createdAt: z.string(),
});

export const ContactChannelSchema = z.enum(["whatsapp", "email", "other"]);

// Plan §7.4: contact details are shared only with explicit consent, and
// only after mutual acceptance. consentGiven is part of the contract.
export const AuthorizedContactSchema = z.object({
  userId: z.string().uuid(),
  channel: ContactChannelSchema,
  value: z.string().trim().min(1),
  consentGiven: z.boolean(),
});

// Plan §7.1: compatibility is evaluated on these explicit criteria for
// BOTH people. There are deliberately NO weights here — criteria and
// weights are an open decision (plan §13), so nothing in this schema
// pretends to score or rank a match.
export const CompatibilityCriteriaSchema = z.object({
  needs: z.array(z.string()),
  aspirations: z.array(z.string()),
  experiences: z.array(z.string()),
  capabilities: z.array(z.string()),
  availability: z.string(),
  intent: z.string().trim().min(1),
});

export const ConnectionRecommendationRequestSchema = z.object({
  proposerId: z.string().uuid(),
  candidateId: z.string().uuid(),
  motive: ConnectionMotiveSchema,
  proposerCriteria: CompatibilityCriteriaSchema,
  candidateCriteria: CompatibilityCriteriaSchema,
});

export type ConnectionMotive = z.infer<typeof ConnectionMotiveSchema>;
export type ConnectionStatus = z.infer<typeof ConnectionStatusSchema>;
export type ConnectionProposalInput = z.infer<typeof ConnectionProposalSchema>;
export type ConnectionRecommendationRequest = z.infer<
  typeof ConnectionRecommendationRequestSchema
>;
export type AuthorizedContact = z.infer<typeof AuthorizedContactSchema>;
