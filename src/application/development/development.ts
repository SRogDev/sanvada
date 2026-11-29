import {
  canInitiate,
  proposeProactively,
  recordProactiveLearning,
  resolveProactiveProposal,
} from "../../domains/development/proactive";
import type { ProactiveProposal } from "../../domains/development/types";
import {
  createReport,
  finishAttempt,
  proposeRecommendation,
  resolveRecommendation,
  startAttempt,
} from "../../domains/experiences/logic";
import type {
  ExperienceAttempt,
  ExperienceRecommendation,
  ExperienceReport,
} from "../../domains/experiences/types";
import type { Evidence } from "../../domains/human-context/types";
import type {
  CompleteAttemptInput,
  DevelopmentDeps,
  InitiateProposalsInput,
  RecommendInput,
  RecordProactiveOutcomeInput,
} from "./ports";

/** Development agent (PLAN §31). Not a habit tracker: depth over streaks.
 *  Pivot iteration 3: the agent also initiates — it proposes experiences
 *  from opportunities instead of waiting for explicit requests, and it
 *  adapts from outcomes. Proposals are invitations, never commands. */
export class DevelopmentAgent {
  constructor(private readonly deps: DevelopmentDeps) {}

  /** Generate experience recommendations for an active objective. */
  async recommendForObjective(
    input: RecommendInput,
  ): Promise<ExperienceRecommendation[]> {
    const objectives = await this.deps.listActiveObjectives(input.userId);
    const objective = objectives.find((o) => o.id === input.objectiveId);
    if (!objective)
      throw new Error(`Objective ${input.objectiveId} not found.`);
    const candidates = await this.deps.candidateExperiences(objective);
    const recommendations: ExperienceRecommendation[] = [];
    for (const c of candidates) {
      const rec = proposeRecommendation({
        userId: input.userId,
        experienceId: c.experienceId,
        agentRunId: input.agentRunId,
        contextSnapshotId: input.contextSnapshotId,
        reason: c.reason,
        fit: c.fit,
        risk: c.risk,
        confidence: c.fit,
      });
      await this.deps.persistRecommendation(rec);
      recommendations.push(rec);
    }
    return recommendations;
  }

  /** Accept a recommendation → resolution + attempt start. */
  async acceptRecommendation(input: {
    recommendationId: string;
  }): Promise<ExperienceAttempt> {
    const rec = await this.requireRecommendation(input.recommendationId);
    const accepted = resolveRecommendation(rec, "accepted");
    await this.deps.updateRecommendation(accepted);
    const attempt = startAttempt({
      userId: accepted.userId,
      experienceId: accepted.experienceId,
      recommendationId: accepted.id,
    });
    await this.deps.persistAttempt(attempt);
    return attempt;
  }

  /** Complete (or abandon) an attempt → report synthesis → evidence. */
  async completeAttempt(
    input: CompleteAttemptInput,
  ): Promise<ExperienceReport> {
    const attempt = await this.requireAttempt(input.attemptId);
    const finished = finishAttempt(attempt, input.outcome);
    await this.deps.updateAttempt(finished);
    if (input.outcome !== "completed") {
      // Abandoned attempts produce no report (domain invariant).
      return this.emptyReport(finished);
    }
    const content = await this.deps.synthesizeReportText(
      finished,
      input.reflection,
    );
    const report = createReport({
      attempt: finished,
      content,
      structuredReflection: input.reflection ?? null,
    });
    await this.deps.persistReport(report);
    await this.deps.submitEvidence(finished.userId, report.content);
    return report;
  }

  /** Ask the companion/safety loop to review an attempt with the user. */
  async requestReview(input: { attemptId: string }): Promise<void> {
    await this.requireAttempt(input.attemptId);
    await this.deps.recordReviewRequest(input.attemptId);
  }

  // --- Proactive Development (pivot plan §§5, 11, iteration 3) --------------

  /**
   * Initiate from opportunities: propose experiences (or connections) as
   * invitations. Returns [] when there is nothing genuine to propose.
   * Duplicates are skipped, not pushed twice; the caller-supplied budget
   * caps how many proposals this run may create. Linkage/certainty
   * violations still throw — those are programmer errors, not silence.
   */
  async initiateProposals(
    input: InitiateProposalsInput,
  ): Promise<ProactiveProposal[]> {
    const prior = await this.deps.listProactiveProposals(input.userId);
    const created: ProactiveProposal[] = [];
    for (const candidate of input.candidates) {
      if (
        !canInitiate({
          priorProposals: [...prior, ...created],
          limits: input.limits,
        })
      )
        break;
      const opportunity = input.opportunities.find(
        (o) => o.id === candidate.opportunityId,
      );
      if (!opportunity)
        throw new Error(`Opportunity ${candidate.opportunityId} not found.`);
      if (
        [...prior, ...created].some(
          (p) =>
            p.status !== "expired" &&
            (("experienceId" in candidate.target &&
              p.experienceId === candidate.target.experienceId) ||
              ("candidateId" in candidate.target &&
                p.candidateId === candidate.target.candidateId &&
                p.motive === candidate.target.motive)),
        ) &&
        !candidate.newReason
      ) {
        continue;
      }
      const proposal = proposeProactively({
        userId: input.userId,
        opportunity,
        target: candidate.target,
        rationale: candidate.rationale,
        certainty: "hypothesis",
        priorProposals: [...prior, ...created],
        newReason: candidate.newReason,
      });
      await this.deps.persistProactiveProposal(proposal);
      created.push(proposal);
    }
    return created;
  }

  /** Decide a proactive proposal (accept / decline). Terminal. */
  async resolveProactiveProposal(input: {
    proposalId: string;
    decision: "accepted" | "declined";
  }): Promise<ProactiveProposal> {
    const proposal = await this.requireProactiveProposal(input.proposalId);
    const decided = resolveProactiveProposal(proposal, input.decision);
    await this.deps.updateProactiveProposal(decided);
    return decided;
  }

  /**
   * Record what was learned from a proposal's outcome as Evidence, so
   * future proposals adapt. Reuses the existing evidence mechanism;
   * no second learning store.
   */
  async recordProactiveOutcome(
    input: RecordProactiveOutcomeInput,
  ): Promise<Evidence> {
    const proposal = await this.requireProactiveProposal(input.proposalId);
    const evidence = recordProactiveLearning(proposal, input.outcome, {
      userId: proposal.userId,
      learned: input.learned,
    });
    await this.deps.submitEvidence(proposal.userId, evidence.content);
    return evidence;
  }

  private emptyReport(attempt: ExperienceAttempt): ExperienceReport {
    return {
      id: `abandoned-${attempt.id}`,
      attemptId: attempt.id,
      content: "",
      structuredReflection: null,
      createdAt: new Date().toISOString(),
    };
  }

  private async requireRecommendation(
    id: string,
  ): Promise<ExperienceRecommendation> {
    const rec = await this.deps.getRecommendation(id);
    if (!rec) throw new Error(`Recommendation ${id} not found.`);
    return rec;
  }

  private async requireAttempt(id: string): Promise<ExperienceAttempt> {
    const attempt = await this.deps.getAttempt(id);
    if (!attempt) throw new Error(`Attempt ${id} not found.`);
    return attempt;
  }

  private async requireProactiveProposal(
    id: string,
  ): Promise<ProactiveProposal> {
    const proposal = await this.deps.getProactiveProposal(id);
    if (!proposal) throw new Error(`Proactive proposal ${id} not found.`);
    return proposal;
  }
}
