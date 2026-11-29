import { randomUUID } from "node:crypto";
import type { ExperienceAttempt } from "@/domains/experiences/types";
import { createEvidence } from "@/domains/human-context/logic";
import type { Evidence } from "@/domains/human-context/types";
import { ValidationError } from "@/shared/errors";
import { ProactiveProposalSchema } from "@/shared/schemas/proactive";
import type { UUID } from "@/shared/types";
import type {
  DevelopmentOpportunity,
  ProactiveLimits,
  ProactiveProposal,
  StagnationThresholds,
} from "./types";

/**
 * Domain logic: proactive development (pivot plan §§5, 11, iteration 3).
 * Pure functions. No I/O, no LLM, no persistence, no chat, no feed,
 * no followers (plan §7.5). Inputs are never mutated.
 *
 * The Development Agent's job here is to identify development
 * opportunities and PROPOSE experiences as invitations — inner, outer,
 * social, or mixed — tied to the person's aspirations and context.
 * It never waits for an explicit request, and it never chats endlessly:
 * when there is no genuine opportunity it proposes nothing.
 *
 * Guardrails (plan §5.2) are refusal rules in this file, not guidelines:
 * no imposing objectives, no continuous pressure, no treating every
 * difficulty as something to fix, no permanent productivity, no
 * hypothesis stated as certainty, no external action without
 * authorization (proposals never act — they only invite).
 *
 * Open decisions (plan §13) — frequency, cooldowns, stagnation
 * thresholds — are caller-supplied parameters with NO invented defaults.
 */

function now(): string {
  return new Date().toISOString();
}

function requireNonEmpty(value: string, field: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new ValidationError(`${field} must not be empty.`);
  return trimmed;
}

// --- Opportunity detection ---------------------------------------------------

export interface AspirationRef {
  claimId: UUID;
  text: string;
  /** Times this aspiration has been expressed across claim versions. */
  mentionCount: number;
  /** Context claims this aspiration relates to (Human Context linkage). */
  contextClaimIds: UUID[];
}

export interface ContextClaimRef {
  claimId: UUID;
  category:
    | "personality"
    | "preference"
    | "value"
    | "interest"
    | "experience"
    | "capability"
    | "behavior_pattern"
    | "emotional_pattern"
    | "social_pattern"
    | "uncertainty";
  text: string;
  /** Experiences already tried for what this claim describes. */
  linkedExperienceIds: UUID[];
}

/** Which claims an experience was proposed for. Caller-supplied linkage
 *  from Human Context / the experience history — the domain never guesses
 *  that an experience "matches" an aspiration from text alone. */
export interface ExperienceClaimLinks {
  aspirationClaimIds: UUID[];
  contextClaimIds: UUID[];
}

export interface DetectOpportunitiesInput {
  userId: UUID;
  aspirations: AspirationRef[];
  contextClaims: ContextClaimRef[];
  attempts: ExperienceAttempt[];
  experienceClaimLinks: Record<string, ExperienceClaimLinks>;
  thresholds: StagnationThresholds;
  now?: string;
}

const PATTERN_CATEGORIES = [
  "behavior_pattern",
  "emotional_pattern",
  "social_pattern",
] as const;

const MS_PER_DAY = 86_400_000;

/**
 * Detects development opportunities from existing domain inputs.
 * Returns [] when there is nothing genuine — silence is a valid outcome.
 * The numeric thresholds come from the caller (plan §13 open); this
 * function only defines the mechanism: what counts as an opportunity.
 */
export function detectOpportunities(
  input: DetectOpportunitiesInput,
): DevelopmentOpportunity[] {
  const at = input.now ?? now();
  const opportunities: DevelopmentOpportunity[] = [];
  const completedExperienceIds = new Set(
    input.attempts
      .filter((a) => a.status === "completed")
      .map((a) => a.experienceId),
  );
  const abandonedExperienceIds = new Set(
    input.attempts
      .filter((a) => a.status === "abandoned")
      .map((a) => a.experienceId),
  );
  const linkedExperiencesForClaim = (claimId: UUID): UUID[] =>
    Object.entries(input.experienceClaimLinks)
      .filter(([, links]) => links.aspirationClaimIds.includes(claimId))
      .map(([experienceId]) => experienceId);

  // Unmatched aspiration: expressed at least as often as the caller
  // threshold, with no completed matching experience yet.
  for (const aspiration of input.aspirations) {
    if (
      aspiration.mentionCount < input.thresholds.repeatedAspirationMinMentions
    )
      continue;
    if (aspiration.contextClaimIds.length === 0) continue;
    const linked = linkedExperiencesForClaim(aspiration.claimId);
    if (linked.some((id) => completedExperienceIds.has(id))) continue;
    opportunities.push({
      id: randomUUID(),
      userId: input.userId,
      kind: "unmatched_aspiration",
      observed:
        `Aspiration "${aspiration.text}" has been expressed ` +
        `${aspiration.mentionCount} times with no completed matching experience yet.`,
      aspirationClaimIds: [aspiration.claimId],
      contextClaimIds: [...aspiration.contextClaimIds],
      whyNow: `The aspiration keeps coming up (${aspiration.mentionCount} mentions) and nothing has been completed for it yet.`,
      createdAt: at,
    });
  }

  // Stagnation: an accepted experience with no follow-up outcome for at
  // least the caller-supplied number of days.
  for (const attempt of input.attempts) {
    if (attempt.status !== "started" || !attempt.startedAt) continue;
    const ageDays =
      (Date.parse(at) - Date.parse(attempt.startedAt)) / MS_PER_DAY;
    if (ageDays < input.thresholds.stagnationDays) continue;
    const links = input.experienceClaimLinks[attempt.experienceId] ?? {
      aspirationClaimIds: [],
      contextClaimIds: [],
    };
    opportunities.push({
      id: randomUUID(),
      userId: input.userId,
      kind: "stagnation",
      observed:
        `Experience ${attempt.experienceId} was accepted ` +
        `${Math.floor(ageDays)} days ago with no follow-up outcome recorded.`,
      aspirationClaimIds: [...links.aspirationClaimIds],
      contextClaimIds: [...links.contextClaimIds],
      whyNow:
        "The accepted experience has sat without a follow-up for longer than the caller-supplied threshold; it may be worth checking in, not pushing.",
      createdAt: at,
    });
  }

  // Pattern worth exploring: a pattern-category claim whose linked
  // experience was abandoned — a difficulty worth understanding, not
  // something to "fix" (plan §5.2: not every difficulty is a defect).
  for (const claim of input.contextClaims) {
    if (!(PATTERN_CATEGORIES as readonly string[]).includes(claim.category))
      continue;
    const linked = claim.linkedExperienceIds;
    if (linked.length === 0) continue;
    if (!linked.some((id) => abandonedExperienceIds.has(id))) continue;
    if (linked.some((id) => completedExperienceIds.has(id))) continue;
    const aspirationIds = [
      ...new Set(
        linked.flatMap(
          (id) => input.experienceClaimLinks[id]?.aspirationClaimIds ?? [],
        ),
      ),
    ];
    opportunities.push({
      id: randomUUID(),
      userId: input.userId,
      kind: "pattern_worth_exploring",
      observed: `Pattern "${claim.text}" is linked to an experience that was abandoned; the pattern may be worth exploring.`,
      aspirationClaimIds: aspirationIds,
      contextClaimIds: [claim.claimId],
      whyNow:
        "An experience connected to this pattern was abandoned — an invitation to understand the pattern, not a prescription to correct it.",
      createdAt: at,
    });
  }

  return opportunities;
}

// --- Proactive proposals -------------------------------------------------------

export type ProactiveTarget =
  | {
      experienceKind: ProactiveProposal["experienceKind"];
      experienceId: UUID;
    }
  | {
      experienceKind: ProactiveProposal["experienceKind"];
      candidateId: UUID;
      motive: ProactiveProposal["motive"];
    };

export interface ProposeProactivelyInput {
  userId: UUID;
  opportunity: DevelopmentOpportunity;
  target: ProactiveTarget;
  rationale: string;
  /** Anything other than "hypothesis" is refused (plan §5.2). */
  certainty: "hypothesis" | "certain";
  priorProposals: ProactiveProposal[];
  /** Required to re-propose a target already proposed/declined; must
   *  differ from the earlier rationale. Mirrors the Iteration 2
   *  no-insistence rule for connections. */
  newReason?: string;
}

/** Phrases that state certainty about the person (plan §5.2). A proposal
 *  carrying one is refused, however it labels itself. */
const CERTAINTY_MARKERS = [
  "i am certain",
  "i'm certain",
  "definitely",
  "certainly",
  "there is no doubt",
  "without a doubt",
  "you are definitely",
];

/** Phrases that turn an invitation into a command (plan §5.2). */
const COMMAND_MARKERS = ["you must", "you have to", "do this now"];

function sameTarget(a: ProactiveTarget, p: ProactiveProposal): boolean {
  if ("experienceId" in a) return p.experienceId === a.experienceId;
  return p.candidateId === a.candidateId && p.motive === a.motive;
}

/**
 * Creates a proactive proposal: an invitation, framed as a hypothesis,
 * linked to the aspiration(s) and context claim(s) of its opportunity.
 * Refuses: missing linkage, certainty, commands, empty rationale, and
 * re-proposing the same target without a new explicit reason.
 */
export function proposeProactively(
  input: ProposeProactivelyInput,
): ProactiveProposal {
  const { opportunity } = input;
  if (opportunity.userId !== input.userId) {
    throw new ValidationError("Opportunity belongs to a different user.");
  }
  if (opportunity.aspirationClaimIds.length === 0) {
    throw new ValidationError(
      "A proposal must reference at least one aspiration it relates to.",
    );
  }
  if (opportunity.contextClaimIds.length === 0) {
    throw new ValidationError(
      "A proposal must reference at least one context claim it relates to.",
    );
  }
  const rationale = requireNonEmpty(input.rationale, "rationale");
  if (input.certainty !== "hypothesis") {
    throw new ValidationError(
      "A proposal is a hypothesis about the person, never a certainty (plan §5.2).",
    );
  }
  const lowered = rationale.toLowerCase();
  if (CERTAINTY_MARKERS.some((m) => lowered.includes(m))) {
    throw new ValidationError(
      "A proposal must not state certainty about the person (plan §5.2).",
    );
  }
  if (COMMAND_MARKERS.some((m) => lowered.includes(m))) {
    throw new ValidationError(
      "A proposal is an invitation, never a command (plan §5.2).",
    );
  }
  // No re-proposal of the same target without a new explicit reason:
  // covers declined/completed experiences and the same connection motive
  // to the same person. Expired proposals do not block.
  const blocking = input.priorProposals.filter(
    (p) => p.status !== "expired" && sameTarget(input.target, p),
  );
  if (blocking.length > 0) {
    const reason = input.newReason?.trim() ?? "";
    if (!reason) {
      throw new ValidationError(
        "This target was already proposed; re-proposing requires a new explicit reason.",
      );
    }
    if (blocking.some((p) => p.rationale.trim() === reason)) {
      throw new ValidationError(
        "Re-proposing requires a new explicit reason, not the earlier rationale.",
      );
    }
  }
  return {
    id: randomUUID(),
    userId: input.userId,
    opportunityId: opportunity.id,
    experienceKind: input.target.experienceKind,
    experienceId:
      "experienceId" in input.target ? input.target.experienceId : null,
    candidateId:
      "candidateId" in input.target ? input.target.candidateId : null,
    motive: "motive" in input.target ? input.target.motive : null,
    rationale,
    certainty: "hypothesis",
    aspirationClaimIds: [...opportunity.aspirationClaimIds],
    contextClaimIds: [...opportunity.contextClaimIds],
    status: "proposed",
    createdAt: now(),
    decidedAt: null,
  };
}

type ProposalDecision = "accepted" | "declined";

/** Proposed → accepted / declined. Terminal: a decided proposal cannot
 *  be decided again. */
export function resolveProactiveProposal(
  proposal: ProactiveProposal,
  decision: ProposalDecision,
): ProactiveProposal {
  if (proposal.status !== "proposed") {
    throw new ValidationError(
      `Proposal is already ${proposal.status}; only proposed proposals can be decided.`,
    );
  }
  return { ...proposal, status: decision, decidedAt: now() };
}

// --- Follow-up + adaptation ----------------------------------------------------
// Reuses the existing Evidence mechanism (human-context createEvidence).
// No second learning store. Only the outcome + lesson + ids are recorded.

export type ProactiveOutcome = "completed" | "declined" | "abandoned";

const OUTCOME_REQUIRES_STATUS: Record<
  ProactiveOutcome,
  ProactiveProposal["status"][]
> = {
  completed: ["accepted"],
  declined: ["declined"],
  abandoned: ["accepted"],
};

export interface RecordProactiveLearningInput {
  userId: UUID;
  /** What was learned from the outcome — required, so adaptation is
   *  recorded, not assumed. */
  learned: string;
}

/**
 * Records what was learned from a proposal's outcome as Evidence, so
 * future proposals can adapt. The outcome must match the proposal's
 * state (a completed outcome requires an accepted proposal, and so on).
 */
export function recordProactiveLearning(
  proposal: ProactiveProposal,
  outcome: ProactiveOutcome,
  input: RecordProactiveLearningInput,
): Evidence {
  if (!OUTCOME_REQUIRES_STATUS[outcome].includes(proposal.status)) {
    throw new ValidationError(
      `Cannot record outcome "${outcome}" for a ${proposal.status} proposal.`,
    );
  }
  if (input.userId !== proposal.userId) {
    throw new ValidationError(
      "Learning can only be recorded for the proposal's own user.",
    );
  }
  const learned = requireNonEmpty(input.learned, "learned");
  return createEvidence({
    userId: input.userId,
    sourceType: "system_observation",
    sourceId: proposal.id,
    content: `Proactive proposal outcome: ${outcome}. Learned: ${learned}`,
    structuredData: {
      proposalId: proposal.id,
      opportunityId: proposal.opportunityId,
      experienceId: proposal.experienceId,
      candidateId: proposal.candidateId,
      motive: proposal.motive,
      outcome,
      learned,
    },
  });
}

// --- Initiative budget (plan §13: frequency is open) ----------------------------

/**
 * Whether the agent may initiate now. The caller supplies the limits;
 * there is NO default window, rate, or cooldown in this function.
 * maxProposals bounds how many proposals the given list may grow to in
 * this run; when a cooldown is supplied, the caller must also supply
 * when the last initiative happened and now, or the check refuses to
 * guess. The caller owns the window the list represents.
 */
export function canInitiate(input: {
  priorProposals: ProactiveProposal[];
  limits: ProactiveLimits;
  lastInitiatedAt?: string;
  now?: string;
}): boolean {
  if (input.priorProposals.length >= input.limits.maxProposals) return false;
  if (input.limits.cooldownMs === undefined) return true;
  if (!input.lastInitiatedAt || !input.now) {
    throw new ValidationError(
      "A cooldown was supplied without lastInitiatedAt/now; the check refuses to guess (plan §13).",
    );
  }
  return (
    Date.parse(input.now) - Date.parse(input.lastInitiatedAt) >=
    input.limits.cooldownMs
  );
}

// --- Boundary validation ---------------------------------------------------------

export function validateProactiveProposal(input: unknown): ProactiveProposal {
  const parsed = ProactiveProposalSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError(
      `Invalid proactive proposal: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`,
    );
  }
  return parsed.data;
}
