import { randomUUID } from "node:crypto";
import { createEvidence } from "@/domains/human-context/logic";
import type { Evidence } from "@/domains/human-context/types";
import { ValidationError } from "@/shared/errors";
import {
  AuthorizedContactSchema,
  ConnectionRecommendationRequestSchema,
} from "@/shared/schemas/connections";
import type { UUID } from "@/shared/types";
import type {
  AuthorizedContact,
  Connection,
  ConnectionMotive,
  ConnectionOutcome,
  ConnectionProposal,
  ConnectionRecommendationRequest,
  SocialAvailability,
} from "./types";

/**
 * Domain logic: connections — Social Sanvada (pivot plan §§7, 11,
 * iteration 2). Pure lifecycle transitions. No I/O, no LLM, no
 * persistence, no chat, no feed, no followers (plan §7.5).
 * Inputs are never mutated.
 */

function now(): string {
  return new Date().toISOString();
}

function requireNonEmpty(value: string, field: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new ValidationError(`${field} must not be empty.`);
  return trimmed;
}

// --- Proposal lifecycle (plan §7.3) -------------------------------------------

export interface ProposeConnectionInput {
  proposerId: UUID;
  candidateId: UUID;
  motive: ConnectionMotive;
  rationale: string;
  /** Initial scope: a simple explicit availability flag per person
   *  (plan §13 leaves the definitive mechanism open). */
  proposerAvailable: boolean;
  candidateAvailable: boolean;
}

export function proposeConnection(
  input: ProposeConnectionInput,
): ConnectionProposal {
  if (input.proposerId === input.candidateId) {
    throw new ValidationError(
      "A person cannot be proposed a connection to themselves.",
    );
  }
  if (!input.proposerAvailable) {
    throw new ValidationError("The proposer is unavailable for connections.");
  }
  if (!input.candidateAvailable) {
    throw new ValidationError("The candidate is unavailable for connections.");
  }
  return {
    id: randomUUID(),
    proposerId: input.proposerId,
    candidateId: input.candidateId,
    motive: input.motive,
    rationale: requireNonEmpty(input.rationale, "rationale"),
    status: "proposed",
    createdAt: now(),
    decidedAt: null,
  };
}

/** Step 4: the proposer authorizes starting the connection. */
export function authorizeProposal(
  proposal: ConnectionProposal,
  authorizerId: UUID,
): ConnectionProposal {
  if (proposal.status !== "proposed") {
    throw new ValidationError(
      `Proposal is already ${proposal.status}; only proposed proposals can be authorized.`,
    );
  }
  if (authorizerId !== proposal.proposerId) {
    throw new ValidationError("Only the proposer can authorize the proposal.");
  }
  return { ...proposal, status: "awaiting_other" };
}

type ProposalDecision = "accepted" | "declined";

/** Step 5: the other person receives the proposal and decides. Terminal. */
export function decideProposal(
  proposal: ConnectionProposal,
  deciderId: UUID,
  decision: ProposalDecision,
): ConnectionProposal {
  if (proposal.status !== "awaiting_other") {
    throw new ValidationError(
      `Proposal is ${proposal.status}; only proposals awaiting the other person can be decided.`,
    );
  }
  if (deciderId !== proposal.candidateId) {
    throw new ValidationError("Only the candidate can decide the proposal.");
  }
  return { ...proposal, status: decision, decidedAt: now() };
}

/** Step 6: mutual acceptance establishes the connection. */
export function establishConnection(proposal: ConnectionProposal): Connection {
  if (proposal.status !== "accepted") {
    throw new ValidationError(
      `Cannot establish a connection from a ${proposal.status} proposal; mutual acceptance is required.`,
    );
  }
  return {
    id: randomUUID(),
    proposalId: proposal.id,
    userAId: proposal.proposerId,
    userBId: proposal.candidateId,
    motive: proposal.motive,
    createdAt: now(),
  };
}

// --- Contact exchange (plan §7.4) ----------------------------------------------

/**
 * Returns the owner's contact details ONLY when the proposal was mutually
 * accepted AND the owner gave explicit consent. Otherwise refuses —
 * contact data is never revealed before mutual acceptance.
 */
export function revealContact(
  proposal: ConnectionProposal,
  contact: AuthorizedContact,
): AuthorizedContact {
  const parsed = AuthorizedContactSchema.safeParse(contact);
  if (!parsed.success) {
    throw new ValidationError("Invalid contact details.");
  }
  if (proposal.status !== "accepted") {
    throw new ValidationError(
      `Contact details are shared only after mutual acceptance; proposal is ${proposal.status}.`,
    );
  }
  if (
    contact.userId !== proposal.proposerId &&
    contact.userId !== proposal.candidateId
  ) {
    throw new ValidationError(
      "Contact belongs to neither party of the proposal.",
    );
  }
  if (!contact.consentGiven) {
    throw new ValidationError(
      "Contact details require explicit consent; none was given.",
    );
  }
  return parsed.data;
}

// --- Rejection respected, no insistence (plan §7.4) -----------------------------

/**
 * A declined proposal can be re-proposed to the same pair ONLY with a new
 * explicit reason, distinct from the declined rationale. Anything else —
 * empty reason, same reason, non-declined proposal — is refused.
 */
export function reproposeConnection(
  declinedProposal: ConnectionProposal,
  newReason: string,
): ConnectionProposal {
  if (declinedProposal.status !== "declined") {
    throw new ValidationError(
      `Only a declined proposal can be re-proposed; this one is ${declinedProposal.status}.`,
    );
  }
  const reason = requireNonEmpty(newReason, "newReason");
  if (reason === declinedProposal.rationale.trim()) {
    throw new ValidationError(
      "Re-proposing requires a new explicit reason, not the declined rationale.",
    );
  }
  return {
    id: randomUUID(),
    proposerId: declinedProposal.proposerId,
    candidateId: declinedProposal.candidateId,
    motive: declinedProposal.motive,
    rationale: reason,
    status: "proposed",
    createdAt: now(),
    decidedAt: null,
  };
}

// --- Availability control (plan §7.4, initial scope) -----------------------------

export function setSocialAvailability(
  userId: UUID,
  availableForConnections: boolean,
): SocialAvailability {
  return { userId, availableForConnections, updatedAt: now() };
}

// --- Recommendation request (plan §§7.1–7.2, §13) --------------------------------

export function validateRecommendationRequest(
  input: unknown,
): ConnectionRecommendationRequest {
  const parsed = ConnectionRecommendationRequestSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError(
      `Invalid connection recommendation request: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`,
    );
  }
  return parsed.data;
}

/**
 * Compatibility ranking is NOT implemented. Criteria and weights are an
 * open decision (plan §13) — this refuses to rank rather than shipping
 * a fake ranking that pretends to work.
 */
export function rankConnectionCandidates(): never {
  throw new ValidationError(
    "Compatibility ranking is not implemented: criteria and weights are an open decision (plan §13).",
  );
}

// --- Outcome recorded as evidence (plan §11) ------------------------------------
// Reuses the existing Evidence mechanism (human-context createEvidence).
// No second evidence store. Only the outcome + motive + ids are recorded —
// never contact details and never the full Human Context.

export interface RecordConnectionOutcomeInput {
  userId: UUID;
  note?: string;
}

const OUTCOME_REQUIRES_STATUS: Record<
  ConnectionOutcome,
  ConnectionProposal["status"][]
> = {
  accepted: ["accepted"],
  declined: ["declined"],
  completed: ["accepted"],
};

export function recordConnectionOutcome(
  proposal: ConnectionProposal,
  outcome: ConnectionOutcome,
  input: RecordConnectionOutcomeInput,
): Evidence {
  if (!OUTCOME_REQUIRES_STATUS[outcome].includes(proposal.status)) {
    throw new ValidationError(
      `Cannot record outcome "${outcome}" for a ${proposal.status} proposal.`,
    );
  }
  if (
    input.userId !== proposal.proposerId &&
    input.userId !== proposal.candidateId
  ) {
    throw new ValidationError(
      "Outcome can only be recorded by a party of the proposal.",
    );
  }
  const otherUserId =
    input.userId === proposal.proposerId
      ? proposal.candidateId
      : proposal.proposerId;
  return createEvidence({
    userId: input.userId,
    sourceType: "system_observation",
    sourceId: proposal.id,
    content:
      `Connection outcome: ${outcome} (motive: ${proposal.motive}).` +
      (input.note ? ` ${input.note.trim()}` : ""),
    structuredData: {
      proposalId: proposal.id,
      motive: proposal.motive,
      outcome,
      proposerId: proposal.proposerId,
      candidateId: proposal.candidateId,
      otherUserId,
    },
  });
}
