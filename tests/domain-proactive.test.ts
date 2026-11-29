import { describe, expect, it } from "vitest";
import {
  canInitiate,
  detectOpportunities,
  proposeProactively,
  recordProactiveLearning,
  resolveProactiveProposal,
  validateProactiveProposal,
} from "../src/domains/development/proactive";
import type {
  DevelopmentOpportunity,
  ProactiveProposal,
} from "../src/domains/development/types";
import type { ExperienceAttempt } from "../src/domains/experiences/types";
import { ValidationError } from "../src/shared/errors";

// Pivot plan §§5, 11, iteration 3 — Proactive Development (agent logic only).
// The Development Agent identifies opportunities and PROPOSES experiences
// (inner, outer, social, mixed) as invitations tied to aspirations and
// context. Silence (no proposal) is a valid outcome. Frequency, cooldowns
// and stagnation thresholds are open decisions (plan §13): every limit is
// a caller-supplied parameter with NO invented default.

const userId = "66666666-6666-4666-8666-666666666666";
const aspirationId = "77777777-7777-4777-8777-777777777777";
const contextId = "88888888-8888-4888-8888-888888888888";
const experienceId = "99999999-9999-4999-8999-999999999999";
const candidateId = "11111111-1111-4111-8111-111111111111";
const NOW = "2026-11-29T12:00:00.000Z";

function opportunity(
  overrides: Partial<DevelopmentOpportunity> = {},
): DevelopmentOpportunity {
  return {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    userId,
    kind: "unmatched_aspiration",
    observed: "Aspiration expressed repeatedly with no matching experience.",
    aspirationClaimIds: [aspirationId],
    contextClaimIds: [contextId],
    whyNow: "The aspiration keeps coming up and nothing has been tried yet.",
    createdAt: NOW,
    ...overrides,
  };
}

function proposed(
  overrides: Partial<ProactiveProposal> = {},
): ProactiveProposal {
  return proposeProactively({
    userId,
    opportunity: opportunity(),
    target: { experienceKind: "outer", experienceId },
    rationale:
      "This might be one way to explore the aspiration — only if it appeals to you.",
    certainty: "hypothesis",
    priorProposals: [],
    ...overrides,
  });
}

function attempt(
  overrides: Partial<ExperienceAttempt> = {},
): ExperienceAttempt {
  return {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    userId,
    experienceId,
    recommendationId: null,
    status: "started",
    startedAt: "2026-11-19T12:00:00.000Z",
    completedAt: null,
    createdAt: "2026-11-19T12:00:00.000Z",
    ...overrides,
  };
}

describe("detectOpportunities — pure logic over context + history", () => {
  it("returns empty when there is nothing genuine to act on (silence is valid)", () => {
    expect(
      detectOpportunities({
        userId,
        aspirations: [],
        contextClaims: [],
        attempts: [],
        experienceClaimLinks: {},
        thresholds: { stagnationDays: 7, repeatedAspirationMinMentions: 2 },
        now: NOW,
      }),
    ).toEqual([]);
  });

  it("flags a repeatedly expressed aspiration with no completed matching experience", () => {
    const opps = detectOpportunities({
      userId,
      aspirations: [
        {
          claimId: aspirationId,
          text: "present my ideas in public",
          mentionCount: 3,
          contextClaimIds: [contextId],
        },
      ],
      contextClaims: [],
      attempts: [],
      experienceClaimLinks: {
        [experienceId]: {
          aspirationClaimIds: [aspirationId],
          contextClaimIds: [contextId],
        },
      },
      thresholds: { stagnationDays: 7, repeatedAspirationMinMentions: 2 },
      now: NOW,
    });
    expect(opps).toHaveLength(1);
    expect(opps[0]?.kind).toBe("unmatched_aspiration");
    expect(opps[0]?.aspirationClaimIds).toContain(aspirationId);
    expect(opps[0]?.contextClaimIds).toContain(contextId);
    expect(opps[0]?.whyNow).toContain("3");
  });

  it("does NOT flag an aspiration mentioned only once (below the caller threshold)", () => {
    const opps = detectOpportunities({
      userId,
      aspirations: [
        {
          claimId: aspirationId,
          text: "present my ideas in public",
          mentionCount: 1,
          contextClaimIds: [contextId],
        },
      ],
      contextClaims: [],
      attempts: [],
      experienceClaimLinks: {},
      thresholds: { stagnationDays: 7, repeatedAspirationMinMentions: 2 },
      now: NOW,
    });
    expect(opps).toEqual([]);
  });

  it("does NOT flag an aspiration whose linked experience was completed", () => {
    const opps = detectOpportunities({
      userId,
      aspirations: [
        {
          claimId: aspirationId,
          text: "present my ideas in public",
          mentionCount: 3,
          contextClaimIds: [contextId],
        },
      ],
      contextClaims: [],
      attempts: [attempt({ status: "completed", completedAt: NOW })],
      experienceClaimLinks: {
        [experienceId]: {
          aspirationClaimIds: [aspirationId],
          contextClaimIds: [contextId],
        },
      },
      thresholds: { stagnationDays: 7, repeatedAspirationMinMentions: 2 },
      now: NOW,
    });
    expect(opps).toEqual([]);
  });

  it("flags stagnation: an accepted experience with no follow-up outcome past the caller threshold", () => {
    const opps = detectOpportunities({
      userId,
      aspirations: [],
      contextClaims: [],
      attempts: [attempt()], // started 10 days before NOW, still open
      experienceClaimLinks: {
        [experienceId]: {
          aspirationClaimIds: [aspirationId],
          contextClaimIds: [contextId],
        },
      },
      thresholds: { stagnationDays: 7, repeatedAspirationMinMentions: 2 },
      now: NOW,
    });
    expect(opps).toHaveLength(1);
    expect(opps[0]?.kind).toBe("stagnation");
    expect(opps[0]?.aspirationClaimIds).toContain(aspirationId);
  });

  it("does NOT flag stagnation for a recently started attempt", () => {
    const opps = detectOpportunities({
      userId,
      aspirations: [],
      contextClaims: [],
      attempts: [
        attempt({ startedAt: "2026-11-28T12:00:00.000Z" }), // 1 day ago
      ],
      experienceClaimLinks: {},
      thresholds: { stagnationDays: 7, repeatedAspirationMinMentions: 2 },
      now: NOW,
    });
    expect(opps).toEqual([]);
  });

  it("flags a pattern worth exploring when its linked experience was abandoned", () => {
    const opps = detectOpportunities({
      userId,
      aspirations: [],
      contextClaims: [
        {
          claimId: contextId,
          category: "emotional_pattern",
          text: "freezes when presenting to a group",
          linkedExperienceIds: [experienceId],
        },
      ],
      attempts: [attempt({ status: "abandoned", completedAt: NOW })],
      experienceClaimLinks: {
        [experienceId]: {
          aspirationClaimIds: [aspirationId],
          contextClaimIds: [contextId],
        },
      },
      thresholds: { stagnationDays: 7, repeatedAspirationMinMentions: 2 },
      now: NOW,
    });
    expect(opps).toHaveLength(1);
    expect(opps[0]?.kind).toBe("pattern_worth_exploring");
    expect(opps[0]?.contextClaimIds).toContain(contextId);
  });
});

describe("proposeProactively — invitations with linkage, never commands", () => {
  it("creates a hypothesis-framed invitation proposal with full linkage", () => {
    const p = proposed();
    expect(p.status).toBe("proposed");
    expect(p.certainty).toBe("hypothesis");
    expect(p.aspirationClaimIds).toContain(aspirationId);
    expect(p.contextClaimIds).toContain(contextId);
    expect(p.experienceId).toBe(experienceId);
    expect(p.decidedAt).toBeNull();
  });

  it("creates a social proposal reusing the Iteration 2 connection motive", () => {
    const p = proposeProactively({
      userId,
      opportunity: opportunity({ kind: "unmatched_aspiration" }),
      target: {
        experienceKind: "social",
        candidateId,
        motive: "mentorship",
      },
      rationale:
        "This person might be able to share experience relevant to the aspiration — only if both of you want to.",
      certainty: "hypothesis",
      priorProposals: [],
    });
    expect(p.candidateId).toBe(candidateId);
    expect(p.motive).toBe("mentorship");
    expect(p.experienceId).toBeNull();
  });

  it("refuses a proposal with no aspiration linkage", () => {
    expect(() =>
      proposeProactively({
        userId,
        opportunity: opportunity({ aspirationClaimIds: [] }),
        target: { experienceKind: "outer", experienceId },
        rationale: "Might help.",
        certainty: "hypothesis",
        priorProposals: [],
      }),
    ).toThrowError(ValidationError);
  });

  it("refuses a proposal with no context-claim linkage", () => {
    expect(() =>
      proposeProactively({
        userId,
        opportunity: opportunity({ contextClaimIds: [] }),
        target: { experienceKind: "outer", experienceId },
        rationale: "Might help.",
        certainty: "hypothesis",
        priorProposals: [],
      }),
    ).toThrowError(ValidationError);
  });

  it("refuses a proposal that states certainty about the person (plan §5.2)", () => {
    expect(() =>
      proposeProactively({
        userId,
        opportunity: opportunity(),
        target: { experienceKind: "outer", experienceId },
        rationale: "Might help.",
        certainty: "certain",
        priorProposals: [],
      }),
    ).toThrowError(ValidationError);
    expect(() =>
      proposeProactively({
        userId,
        opportunity: opportunity(),
        target: { experienceKind: "outer", experienceId },
        rationale: "I am certain this will fix your fear of presenting.",
        certainty: "hypothesis",
        priorProposals: [],
      }),
    ).toThrowError(ValidationError);
  });

  it("refuses a proposal phrased as a command, not an invitation (plan §5.2)", () => {
    expect(() =>
      proposeProactively({
        userId,
        opportunity: opportunity(),
        target: { experienceKind: "outer", experienceId },
        rationale: "You must do this now to fix the problem.",
        certainty: "hypothesis",
        priorProposals: [],
      }),
    ).toThrowError(ValidationError);
  });

  it("refuses re-proposing the same experience without a new explicit reason", () => {
    const first = proposed();
    expect(() =>
      proposeProactively({
        userId,
        opportunity: opportunity(),
        target: { experienceKind: "outer", experienceId },
        rationale: "Might help.",
        certainty: "hypothesis",
        priorProposals: [first],
      }),
    ).toThrowError(ValidationError);
    expect(() =>
      proposeProactively({
        userId,
        opportunity: opportunity(),
        target: { experienceKind: "outer", experienceId },
        rationale: first.rationale,
        certainty: "hypothesis",
        priorProposals: [first],
        newReason: first.rationale,
      }),
    ).toThrowError(ValidationError);
  });

  it("allows re-proposing the same experience with a distinct new reason", () => {
    const first = proposed();
    const second = proposeProactively({
      userId,
      opportunity: opportunity(),
      target: { experienceKind: "outer", experienceId },
      rationale:
        "A new angle: the last attempt ended early, and a shorter version might fit better.",
      certainty: "hypothesis",
      priorProposals: [first],
      newReason:
        "A new angle: the last attempt ended early, and a shorter version might fit better.",
    });
    expect(second.status).toBe("proposed");
    expect(second.id).not.toBe(first.id);
  });

  it("refuses re-proposing the same connection motive to the same person without a new reason", () => {
    const first = proposeProactively({
      userId,
      opportunity: opportunity(),
      target: {
        experienceKind: "social",
        candidateId,
        motive: "mentorship",
      },
      rationale: "Might be a useful mentor.",
      certainty: "hypothesis",
      priorProposals: [],
    });
    const declined = resolveProactiveProposal(first, "declined");
    expect(() =>
      proposeProactively({
        userId,
        opportunity: opportunity(),
        target: {
          experienceKind: "social",
          candidateId,
          motive: "mentorship",
        },
        rationale: "Might be a useful mentor.",
        certainty: "hypothesis",
        priorProposals: [declined],
      }),
    ).toThrowError(ValidationError);
  });
});

describe("resolveProactiveProposal — terminal decisions", () => {
  it("accepts or declines a proposed proposal, then refuses further transitions", () => {
    const p = proposed();
    expect(resolveProactiveProposal(p, "accepted").status).toBe("accepted");
    const declined = resolveProactiveProposal(p, "declined");
    expect(declined.status).toBe("declined");
    expect(declined.decidedAt).not.toBeNull();
    expect(() => resolveProactiveProposal(declined, "accepted")).toThrowError(
      ValidationError,
    );
  });
});

describe("recordProactiveLearning — adaptation reuses the Evidence system", () => {
  it("records what was learned from a completed outcome as Evidence", () => {
    const accepted = resolveProactiveProposal(proposed(), "accepted");
    const evidence = recordProactiveLearning(accepted, "completed", {
      userId,
      learned:
        "A short, low-stakes version felt doable; the full version did not.",
    });
    expect(evidence.sourceType).toBe("system_observation");
    expect(evidence.sourceId).toBe(accepted.id);
    const data = evidence.structuredData as Record<string, unknown>;
    expect(data.outcome).toBe("completed");
    expect(data.proposalId).toBe(accepted.id);
    expect(data.opportunityId).toBe(accepted.opportunityId);
    expect(data.learned).toContain("short");
  });

  it("records a declined outcome as Evidence", () => {
    const declined = resolveProactiveProposal(proposed(), "declined");
    const evidence = recordProactiveLearning(declined, "declined", {
      userId,
      learned:
        "The timing felt wrong; the person asked not to be pushed on this.",
    });
    expect((evidence.structuredData as Record<string, unknown>).outcome).toBe(
      "declined",
    );
  });

  it("refuses an outcome that does not match the proposal state", () => {
    const p = proposed();
    expect(() =>
      recordProactiveLearning(p, "completed", { userId, learned: "x" }),
    ).toThrowError(ValidationError);
    const declined = resolveProactiveProposal(proposed(), "declined");
    expect(() =>
      recordProactiveLearning(declined, "completed", { userId, learned: "x" }),
    ).toThrowError(ValidationError);
  });

  it("refuses recording learning with no lesson stated", () => {
    const accepted = resolveProactiveProposal(proposed(), "accepted");
    expect(() =>
      recordProactiveLearning(accepted, "completed", { userId, learned: "  " }),
    ).toThrowError(ValidationError);
  });
});

describe("canInitiate — caller-supplied limits only, no invented defaults (plan §13)", () => {
  it("allows initiative while under the caller-supplied maximum", () => {
    expect(
      canInitiate({ priorProposals: [], limits: { maxProposals: 1 } }),
    ).toBe(true);
    expect(
      canInitiate({
        priorProposals: [proposed()],
        limits: { maxProposals: 2 },
      }),
    ).toBe(true);
  });

  it("refuses initiative at or above the caller-supplied maximum", () => {
    expect(
      canInitiate({
        priorProposals: [proposed()],
        limits: { maxProposals: 1 },
      }),
    ).toBe(false);
    expect(
      canInitiate({ priorProposals: [], limits: { maxProposals: 0 } }),
    ).toBe(false);
  });

  it("honours a caller-supplied cooldown, and refuses to guess when its inputs are missing", () => {
    expect(
      canInitiate({
        priorProposals: [],
        limits: { maxProposals: 2, cooldownMs: 3_600_000 },
        lastInitiatedAt: "2026-11-29T11:30:00.000Z",
        now: NOW,
      }),
    ).toBe(false);
    expect(
      canInitiate({
        priorProposals: [],
        limits: { maxProposals: 2, cooldownMs: 3_600_000 },
        lastInitiatedAt: "2026-11-29T10:00:00.000Z",
        now: NOW,
      }),
    ).toBe(true);
    expect(() =>
      canInitiate({
        priorProposals: [],
        limits: { maxProposals: 2, cooldownMs: 3_600_000 },
      }),
    ).toThrowError(ValidationError);
  });
});

describe("validateProactiveProposal — Zod contract at the boundary", () => {
  it("accepts a valid proposal and rejects certainty, empty rationale, missing linkage", () => {
    expect(validateProactiveProposal(proposed()).status).toBe("proposed");
    expect(() =>
      validateProactiveProposal({ ...proposed(), certainty: "certain" }),
    ).toThrowError(ValidationError);
    expect(() =>
      validateProactiveProposal({ ...proposed(), rationale: "   " }),
    ).toThrowError(ValidationError);
    expect(() =>
      validateProactiveProposal({ ...proposed(), aspirationClaimIds: [] }),
    ).toThrowError(ValidationError);
  });
});
