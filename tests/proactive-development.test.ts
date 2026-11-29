/**
 * Pivot iteration 3 — Proactive Development (plan §§5, 11).
 *
 * The Development Agent initiates: given opportunities + candidates it
 * proposes experiences as invitations, returns nothing when there is no
 * genuine opportunity, never pushes the same proposal twice, respects the
 * caller-supplied initiative budget, and records what was learned from an
 * outcome through the existing Evidence mechanism.
 */
import { describe, expect, it } from "vitest";
import { DevelopmentAgent } from "../src/application/development/development.js";
import type { DevelopmentDeps } from "../src/application/development/ports.js";
import type {
  DevelopmentOpportunity,
  ProactiveProposal,
} from "../src/domains/development/types.js";
import type {
  ExperienceAttempt,
  ExperienceRecommendation,
  ExperienceReport,
} from "../src/domains/experiences/types.js";

const userId = "66666666-6666-4666-8666-666666666666";
const aspirationId = "77777777-7777-4777-8777-777777777777";
const contextId = "88888888-8888-4888-8888-888888888888";
const experienceId = "99999999-9999-4999-8999-999999999999";

const store = {
  recommendations: new Map<string, ExperienceRecommendation>(),
  attempts: new Map<string, ExperienceAttempt>(),
  reports: [] as ExperienceReport[],
  reviewRequests: [] as string[],
  evidence: [] as { userId: string; content: string }[],
  proactive: new Map<string, ProactiveProposal>(),
};

function makeDeps(): DevelopmentDeps {
  return {
    listActiveObjectives: async (userId) => [
      {
        id: "obj-1",
        userId,
        title: "Become more reflective",
        description: null,
        status: "active",
        createdAt: "",
        updatedAt: "",
      },
    ],
    candidateExperiences: async () => [
      {
        experienceId: "exp-1",
        fit: 0.8,
        risk: "low" as const,
        reason: "Matches reflection goal",
      },
    ],
    persistRecommendation: async (r) => {
      store.recommendations.set(r.id, r);
    },
    getRecommendation: async (id) => store.recommendations.get(id) ?? null,
    updateRecommendation: async (r) => {
      store.recommendations.set(r.id, r);
    },
    persistAttempt: async (a) => {
      store.attempts.set(a.id, a);
    },
    getAttempt: async (id) => store.attempts.get(id) ?? null,
    updateAttempt: async (a) => {
      store.attempts.set(a.id, a);
    },
    persistReport: async (r) => {
      store.reports.push(r);
    },
    synthesizeReportText: async (attempt) =>
      `Reflection on attempt ${attempt.id}: completed with intention.`,
    recordReviewRequest: async (attemptId) => {
      store.reviewRequests.push(attemptId);
    },
    submitEvidence: async (userId, content) => {
      store.evidence.push({ userId, content });
    },
    listProactiveProposals: async () => [...store.proactive.values()],
    persistProactiveProposal: async (p) => {
      store.proactive.set(p.id, p);
    },
    getProactiveProposal: async (id) => store.proactive.get(id) ?? null,
    updateProactiveProposal: async (p) => {
      store.proactive.set(p.id, p);
    },
  };
}

function opportunity(): DevelopmentOpportunity {
  return {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    userId,
    kind: "unmatched_aspiration",
    observed: "Aspiration expressed repeatedly with no matching experience.",
    aspirationClaimIds: [aspirationId],
    contextClaimIds: [contextId],
    whyNow: "The aspiration keeps coming up and nothing has been tried yet.",
    createdAt: "2026-11-29T12:00:00.000Z",
  };
}

describe("DevelopmentAgent — proactive initiative", () => {
  it("returns no proposals when there is no opportunity (silence is valid)", async () => {
    const agent = new DevelopmentAgent(makeDeps());
    const created = await agent.initiateProposals({
      userId,
      opportunities: [],
      candidates: [],
      limits: { maxProposals: 2 },
    });
    expect(created).toEqual([]);
  });

  it("proposes an experience as an invitation, linked to the opportunity", async () => {
    store.proactive.clear();
    const agent = new DevelopmentAgent(makeDeps());
    const created = await agent.initiateProposals({
      userId,
      opportunities: [opportunity()],
      candidates: [
        {
          opportunityId: opportunity().id,
          target: { experienceKind: "outer", experienceId },
          rationale:
            "This might be one way to explore the aspiration — only if it appeals to you.",
        },
      ],
      limits: { maxProposals: 2 },
    });
    expect(created).toHaveLength(1);
    expect(created[0]?.status).toBe("proposed");
    expect(created[0]?.certainty).toBe("hypothesis");
    expect(created[0]?.opportunityId).toBe(opportunity().id);
    expect(store.proactive.size).toBe(1);
  });

  it("does not push the same opportunity + experience twice", async () => {
    store.proactive.clear();
    const agent = new DevelopmentAgent(makeDeps());
    const input = {
      userId,
      opportunities: [opportunity()],
      candidates: [
        {
          opportunityId: opportunity().id,
          target: { experienceKind: "outer", experienceId } as const,
          rationale:
            "This might be one way to explore the aspiration — only if it appeals to you.",
        },
      ],
      limits: { maxProposals: 2 },
    };
    expect(await agent.initiateProposals(input)).toHaveLength(1);
    expect(await agent.initiateProposals(input)).toHaveLength(0);
    expect(store.proactive.size).toBe(1);
  });

  it("respects the caller-supplied initiative budget (no invented default)", async () => {
    store.proactive.clear();
    const agent = new DevelopmentAgent(makeDeps());
    const secondOpportunity: DevelopmentOpportunity = {
      ...opportunity(),
      id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    };
    const created = await agent.initiateProposals({
      userId,
      opportunities: [opportunity(), secondOpportunity],
      candidates: [
        {
          opportunityId: opportunity().id,
          target: { experienceKind: "outer", experienceId },
          rationale: "First invitation — only if it appeals to you.",
        },
        {
          opportunityId: secondOpportunity.id,
          target: {
            experienceKind: "inner",
            experienceId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          },
          rationale: "Second invitation — only if it appeals to you.",
        },
      ],
      limits: { maxProposals: 1 },
    });
    expect(created).toHaveLength(1);
  });

  it("refuses a candidate whose proposal states certainty", async () => {
    store.proactive.clear();
    const agent = new DevelopmentAgent(makeDeps());
    await expect(
      agent.initiateProposals({
        userId,
        opportunities: [opportunity()],
        candidates: [
          {
            opportunityId: opportunity().id,
            target: { experienceKind: "outer", experienceId },
            rationale: "I am certain this will fix you.",
          },
        ],
        limits: { maxProposals: 2 },
      }),
    ).rejects.toThrow();
    expect(store.proactive.size).toBe(0);
  });

  it("records what was learned from an outcome as evidence (adaptation)", async () => {
    store.proactive.clear();
    store.evidence.length = 0;
    const agent = new DevelopmentAgent(makeDeps());
    const [proposal] = await agent.initiateProposals({
      userId,
      opportunities: [opportunity()],
      candidates: [
        {
          opportunityId: opportunity().id,
          target: { experienceKind: "outer", experienceId },
          rationale:
            "This might be one way to explore the aspiration — only if it appeals to you.",
        },
      ],
      limits: { maxProposals: 2 },
    });
    if (!proposal) throw new Error("expected a proposal");
    await agent.resolveProactiveProposal({
      proposalId: proposal.id,
      decision: "accepted",
    });
    const evidence = await agent.recordProactiveOutcome({
      proposalId: proposal.id,
      outcome: "completed",
      learned: "A short, low-stakes version felt doable.",
    });
    expect(evidence.structuredData).toMatchObject({
      proposalId: proposal.id,
      outcome: "completed",
    });
    expect(evidence.sourceId).toBe(proposal.id);
    expect(store.evidence.length).toBeGreaterThan(0);
    expect(store.evidence[store.evidence.length - 1]?.content).toContain(
      "completed",
    );
  });
});
