import type {
  DevelopmentOpportunity,
  Objective,
  ProactiveLimits,
  ProactiveProposal,
} from "../../domains/development/types";
import type {
  ExperienceAttempt,
  ExperienceRecommendation,
  ExperienceReport,
  ExperienceRisk,
} from "../../domains/experiences/types";
import type { ConnectionMotive } from "../../shared/schemas/connections";

export interface ExperienceCandidate {
  experienceId: string;
  fit: number;
  risk: ExperienceRisk;
  reason: string;
}

export interface RecommendInput {
  userId: string;
  objectiveId: string;
  agentRunId: string;
  contextSnapshotId: string;
}

// --- Proactive Development (pivot plan §§5, 11, iteration 3) ------------------
// The agent initiates from opportunities, not from explicit requests.
// Limits are caller-supplied (plan §13 open); there is no default budget.

export type ProactiveCandidateTarget =
  | {
      experienceKind: ProactiveProposal["experienceKind"];
      experienceId: string;
    }
  | {
      experienceKind: ProactiveProposal["experienceKind"];
      candidateId: string;
      motive: ConnectionMotive;
    };

export interface ProactiveCandidate {
  opportunityId: string;
  target: ProactiveCandidateTarget;
  rationale: string;
  /** Required to re-propose a target already proposed/declined. */
  newReason?: string;
}

export interface InitiateProposalsInput {
  userId: string;
  opportunities: DevelopmentOpportunity[];
  candidates: ProactiveCandidate[];
  limits: ProactiveLimits;
}

export interface RecordProactiveOutcomeInput {
  proposalId: string;
  outcome: "completed" | "declined" | "abandoned";
  /** What was learned from the outcome — required, for adaptation. */
  learned: string;
}

export interface DevelopmentDeps {
  listActiveObjectives: (userId: string) => Promise<Objective[]>;
  candidateExperiences: (
    objective: Objective,
  ) => Promise<ExperienceCandidate[]>;
  persistRecommendation: (r: ExperienceRecommendation) => Promise<void>;
  getRecommendation: (id: string) => Promise<ExperienceRecommendation | null>;
  updateRecommendation: (r: ExperienceRecommendation) => Promise<void>;
  persistAttempt: (a: ExperienceAttempt) => Promise<void>;
  getAttempt: (id: string) => Promise<ExperienceAttempt | null>;
  updateAttempt: (a: ExperienceAttempt) => Promise<void>;
  persistReport: (r: ExperienceReport) => Promise<void>;
  synthesizeReportText: (
    attempt: ExperienceAttempt,
    reflection?: Record<string, unknown>,
  ) => Promise<string>;
  recordReviewRequest: (attemptId: string) => Promise<void>;
  /** Routes the report content into the Human Context Engine as evidence. */
  submitEvidence: (userId: string, content: string) => Promise<void>;
  /** Proactive proposals already made (for de-duplication + budget). */
  listProactiveProposals: (userId: string) => Promise<ProactiveProposal[]>;
  persistProactiveProposal: (p: ProactiveProposal) => Promise<void>;
  getProactiveProposal: (id: string) => Promise<ProactiveProposal | null>;
  updateProactiveProposal: (p: ProactiveProposal) => Promise<void>;
}

export interface CompleteAttemptInput {
  attemptId: string;
  outcome: "completed" | "abandoned";
  reflection?: Record<string, unknown>;
}
