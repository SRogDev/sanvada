import type { ConnectionMotive } from "@/shared/schemas/connections";
import type { ISODateString, UUID } from "@/shared/types";

/**
 * Domain: development (PLAN §§14–15).
 * This is NOT a habit tracker: plans describe developmental direction,
 * not rigid schedules.
 */
export type ObjectiveStatus = "active" | "paused" | "completed" | "archived";

export interface Objective {
  id: UUID;
  userId: UUID;
  title: string;
  description: string | null;
  status: ObjectiveStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type DevelopmentPlanStatus =
  | "active"
  | "paused"
  | "completed"
  | "archived";

export interface DevelopmentPlan {
  id: UUID;
  userId: UUID;
  title: string;
  summary: string | null;
  status: DevelopmentPlanStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type DevelopmentPlanItemStatus =
  | "proposed"
  | "active"
  | "completed"
  | "dropped";

export interface DevelopmentPlanItem {
  id: UUID;
  developmentPlanId: UUID;
  objectiveId: UUID | null;
  description: string;
  priority: number;
  status: DevelopmentPlanItemStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

// --- Proactive Development (pivot plan §§5, 11, iteration 3) ------------------
// The Development Agent identifies opportunities and PROPOSES experiences
// as invitations. A proposal is a hypothesis, never a certainty, and must
// reference the aspiration(s) and context claim(s) it relates to.
// Frequency, cooldowns and stagnation thresholds are open decisions
// (plan §13): limits are caller-supplied, with NO defaults anywhere.

export type OpportunityKind =
  | "unmatched_aspiration"
  | "stagnation"
  | "pattern_worth_exploring";

export interface DevelopmentOpportunity {
  id: UUID;
  userId: UUID;
  kind: OpportunityKind;
  /** What was observed, in plain language. */
  observed: string;
  aspirationClaimIds: UUID[];
  contextClaimIds: UUID[];
  /** Why this is worth raising now (not a schedule — a reason). */
  whyNow: string;
  createdAt: ISODateString;
}

/** Plan §6.1: experiences are inner, outer, social, or mixed. */
export type ExperienceKind = "inner" | "outer" | "social" | "mixed";

export type ProactiveProposalStatus =
  | "proposed"
  | "accepted"
  | "declined"
  | "expired";

/** Plan §5.2: a proposal is always a hypothesis, never a certainty. */
export type ProactiveCertainty = "hypothesis";

export interface ProactiveProposal {
  id: UUID;
  userId: UUID;
  opportunityId: UUID;
  experienceKind: ExperienceKind;
  /** The proposed experience, if the proposal is experience-based. */
  experienceId: UUID | null;
  /** The proposed person, if the proposal is connection-based (iteration 2). */
  candidateId: UUID | null;
  /** Connection motive, only for connection-based proposals. */
  motive: ConnectionMotive | null;
  rationale: string;
  certainty: ProactiveCertainty;
  aspirationClaimIds: UUID[];
  contextClaimIds: UUID[];
  status: ProactiveProposalStatus;
  createdAt: ISODateString;
  decidedAt: ISODateString | null;
}

/** Caller-supplied initiative budget. No default: frequency is open (§13). */
export interface ProactiveLimits {
  maxProposals: number;
  /** Optional caller-supplied minimum gap between initiatives, in ms. */
  cooldownMs?: number;
}

/** Caller-supplied stagnation thresholds. No defaults (§13). */
export interface StagnationThresholds {
  /** Days an accepted experience may sit with no follow-up outcome. */
  stagnationDays: number;
  /** Mentions at which a repeated aspiration counts as "repeated". */
  repeatedAspirationMinMentions: number;
}
