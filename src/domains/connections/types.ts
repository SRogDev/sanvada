import type {
  ConnectionMotive,
  ConnectionStatus,
} from "@/shared/schemas/connections";
import type { ISODateString, UUID } from "@/shared/types";

/**
 * Domain: connections — Social Sanvada (pivot plan §§7, 11, iteration 2).
 * Connection domain only: propose → authorize → decide → connect.
 * There is deliberately NO internal chat, NO feed, NO followers
 * mechanism here or anywhere in this iteration (plan §7.5).
 */

export type { ConnectionMotive, ConnectionStatus };

// Plan §7.3: mutual-acceptance flow. proposed = Sanvada identified the
// opportunity and checked it makes sense; awaiting_other = the proposer
// authorized and the candidate has the proposal; accepted / declined
// are terminal decisions by the candidate.
export interface ConnectionProposal {
  id: UUID;
  proposerId: UUID;
  candidateId: UUID;
  motive: ConnectionMotive;
  /** Why this connection could be valuable — the authorized summary shown
   *  to both people. Never the full Human Context (plan §7.4). */
  rationale: string;
  status: ConnectionStatus;
  createdAt: ISODateString;
  decidedAt: ISODateString | null;
}

// Established only after mutual acceptance (plan §7.3 step 6).
export interface Connection {
  id: UUID;
  proposalId: UUID;
  userAId: UUID;
  userBId: UUID;
  motive: ConnectionMotive;
  createdAt: ISODateString;
}

export type ContactChannel = "whatsapp" | "email" | "other";

// Plan §7.4: contact details are revealed only after mutual acceptance
// AND explicit consent (consentGiven). WhatsApp is never shared without it.
export interface AuthorizedContact {
  userId: UUID;
  channel: ContactChannel;
  value: string;
  consentGiven: boolean;
}

// Plan §7.1: explicit recommendation criteria for ONE person. Both sides
// of a proposal carry one of these. No weights — undecided (plan §13).
export interface CompatibilityCriteria {
  needs: string[];
  aspirations: string[];
  experiences: string[];
  capabilities: string[];
  availability: string;
  intent: string;
}

export interface ConnectionRecommendationRequest {
  proposerId: UUID;
  candidateId: UUID;
  motive: ConnectionMotive;
  proposerCriteria: CompatibilityCriteria;
  candidateCriteria: CompatibilityCriteria;
}

export type ConnectionOutcome = "accepted" | "declined" | "completed";

// Plan §7.4: availability control. A person can mark themselves
// unavailable for connections. This is a simple explicit flag — the
// initial scope, not the definitive availability mechanism (plan §13).
export interface SocialAvailability {
  userId: UUID;
  availableForConnections: boolean;
  updatedAt: ISODateString;
}
