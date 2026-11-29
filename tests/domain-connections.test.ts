import { describe, expect, it } from "vitest";
import {
  authorizeProposal,
  decideProposal,
  establishConnection,
  proposeConnection,
  rankConnectionCandidates,
  recordConnectionOutcome,
  reproposeConnection,
  revealContact,
  setSocialAvailability,
  validateRecommendationRequest,
} from "../src/domains/connections/logic";
import { ValidationError } from "../src/shared/errors";
import {
  ConnectionMotiveSchema,
  ConnectionProposalSchema,
} from "../src/shared/schemas/connections";

const proposerId = "11111111-1111-4111-8111-111111111111";
const candidateId = "22222222-2222-4222-8222-222222222222";

function proposed() {
  return proposeConnection({
    proposerId,
    candidateId,
    motive: "mentorship",
    rationale:
      "candidate has shipped projects the proposer wants to learn from",
    proposerAvailable: true,
    candidateAvailable: true,
  });
}

function awaitingOther() {
  return authorizeProposal(proposed(), proposerId);
}

describe("ConnectionProposal lifecycle (plan §7.3)", () => {
  it("starts proposed and rejects self-connections, empty rationale, unavailable parties", () => {
    const p = proposed();
    expect(p.status).toBe("proposed");
    expect(p.motive).toBe("mentorship");
    expect(p.decidedAt).toBeNull();
    expect(() =>
      proposeConnection({
        proposerId,
        candidateId: proposerId,
        motive: "learning",
        rationale: "x",
        proposerAvailable: true,
        candidateAvailable: true,
      }),
    ).toThrowError(ValidationError);
    expect(() =>
      proposeConnection({
        proposerId,
        candidateId,
        motive: "learning",
        rationale: "   ",
        proposerAvailable: true,
        candidateAvailable: true,
      }),
    ).toThrowError(ValidationError);
    expect(() =>
      proposeConnection({
        proposerId,
        candidateId,
        motive: "learning",
        rationale: "x",
        proposerAvailable: false,
        candidateAvailable: true,
      }),
    ).toThrowError(ValidationError);
    expect(() =>
      proposeConnection({
        proposerId,
        candidateId,
        motive: "learning",
        rationale: "x",
        proposerAvailable: true,
        candidateAvailable: false,
      }),
    ).toThrowError(ValidationError);
  });

  it("moves proposed → awaiting_other only when the proposer authorizes", () => {
    expect(authorizeProposal(proposed(), proposerId).status).toBe(
      "awaiting_other",
    );
    expect(() => authorizeProposal(proposed(), candidateId)).toThrowError(
      ValidationError,
    );
    const awaiting = awaitingOther();
    expect(() => authorizeProposal(awaiting, proposerId)).toThrowError(
      ValidationError,
    );
  });

  it("moves awaiting_other → accepted | declined once, decided only by the candidate", () => {
    expect(
      decideProposal(awaitingOther(), candidateId, "accepted").status,
    ).toBe("accepted");
    expect(
      decideProposal(awaitingOther(), candidateId, "declined").status,
    ).toBe("declined");
    expect(() =>
      decideProposal(awaitingOther(), proposerId, "accepted"),
    ).toThrowError(ValidationError);
    expect(() =>
      decideProposal(proposed(), candidateId, "accepted"),
    ).toThrowError(ValidationError);
    const accepted = decideProposal(awaitingOther(), candidateId, "accepted");
    expect(accepted.decidedAt).not.toBeNull();
    expect(() =>
      decideProposal(accepted, candidateId, "declined"),
    ).toThrowError(ValidationError);
  });
});

describe("Contact exchange (plan §7.4)", () => {
  it("reveals contact details ONLY after mutual acceptance and explicit consent", () => {
    const contact = {
      userId: candidateId,
      channel: "whatsapp" as const,
      value: "+53 5 123 4567",
      consentGiven: true,
    };
    const accepted = decideProposal(awaitingOther(), candidateId, "accepted");
    expect(revealContact(accepted, contact)).toEqual(contact);
    expect(() => revealContact(proposed(), contact)).toThrowError(
      ValidationError,
    );
    expect(() => revealContact(awaitingOther(), contact)).toThrowError(
      ValidationError,
    );
    const declined = decideProposal(awaitingOther(), candidateId, "declined");
    expect(() => revealContact(declined, contact)).toThrowError(
      ValidationError,
    );
    expect(() =>
      revealContact(accepted, { ...contact, consentGiven: false }),
    ).toThrowError(ValidationError);
  });

  it("establishes a Connection only from an accepted proposal", () => {
    const accepted = decideProposal(awaitingOther(), candidateId, "accepted");
    const connection = establishConnection(accepted);
    expect(connection.proposalId).toBe(accepted.id);
    expect(connection.userAId).toBe(proposerId);
    expect(connection.userBId).toBe(candidateId);
    expect(connection.motive).toBe("mentorship");
    expect(() => establishConnection(proposed())).toThrowError(ValidationError);
    const declined = decideProposal(awaitingOther(), candidateId, "declined");
    expect(() => establishConnection(declined)).toThrowError(ValidationError);
  });
});

describe("Rejection is respected, no insistence (plan §7.4)", () => {
  it("a declined proposal cannot be re-proposed without a new explicit reason", () => {
    const declined = decideProposal(awaitingOther(), candidateId, "declined");
    expect(() => reproposeConnection(declined, "")).toThrowError(
      ValidationError,
    );
    expect(() =>
      reproposeConnection(declined, declined.rationale),
    ).toThrowError(ValidationError);
    const again = reproposeConnection(
      declined,
      "new reason: candidate now mentors in a community the proposer joined",
    );
    expect(again.status).toBe("proposed");
    expect(again.proposerId).toBe(proposerId);
    expect(again.candidateId).toBe(candidateId);
    const accepted = decideProposal(awaitingOther(), candidateId, "accepted");
    expect(() => reproposeConnection(accepted, "a new reason")).toThrowError(
      ValidationError,
    );
  });
});

describe("Recommendation criteria (plan §§7.1–7.2, §13)", () => {
  it("validates an explicit criteria request for BOTH people, with a closed motive enum", () => {
    const request = {
      proposerId,
      candidateId,
      motive: "collaboration",
      proposerCriteria: {
        needs: ["feedback on a prototype"],
        aspirations: ["ship a first product"],
        experiences: ["built a landing page"],
        capabilities: ["frontend"],
        availability: "weekends",
        intent: "find a collaborator for a small project",
      },
      candidateCriteria: {
        needs: ["a design partner"],
        aspirations: ["learn product thinking"],
        experiences: ["ran a student club"],
        capabilities: ["design"],
        availability: "weekends",
        intent: "co-build something small",
      },
    };
    expect(validateRecommendationRequest(request)).toEqual(request);
    expect(() =>
      validateRecommendationRequest({ ...request, motive: "dating" }),
    ).toThrowError(ValidationError);
    expect(() =>
      validateRecommendationRequest({
        ...request,
        proposerCriteria: { ...request.proposerCriteria, intent: "  " },
      }),
    ).toThrowError(ValidationError);
  });

  it("refuses to rank: compatibility criteria and weights are an open decision (plan §13)", () => {
    expect(() => rankConnectionCandidates()).toThrowError(ValidationError);
    expect(() => rankConnectionCandidates()).toThrowError(
      /not implemented|open decision/i,
    );
  });

  it("Zod schemas enforce the closed motive enum and the proposal shape", () => {
    expect(ConnectionMotiveSchema.parse("community")).toBe("community");
    expect(() => ConnectionMotiveSchema.parse("dating")).toThrow();
    const proposal = proposed();
    const parsed = ConnectionProposalSchema.parse(proposal);
    expect(parsed.id).toBe(proposal.id);
    expect(parsed.status).toBe("proposed");
    expect(() =>
      ConnectionProposalSchema.parse({ ...proposed(), status: "ghosted" }),
    ).toThrow();
  });
});

describe("Availability control (plan §7.4)", () => {
  it("a person can mark themselves unavailable for connections", () => {
    expect(setSocialAvailability(proposerId, false)).toMatchObject({
      userId: proposerId,
      availableForConnections: false,
    });
    expect(
      setSocialAvailability(proposerId, true).availableForConnections,
    ).toBe(true);
  });
});

describe("Connection outcome recorded as evidence (plan §11)", () => {
  it("an accepted or declined outcome produces an immutable evidence record", () => {
    const accepted = decideProposal(awaitingOther(), candidateId, "accepted");
    const evidence = recordConnectionOutcome(accepted, "accepted", {
      userId: proposerId,
      note: "both accepted; contact shared with consent",
    });
    expect(evidence.sourceType).toBe("system_observation");
    expect(evidence.sourceId).toBe(accepted.id);
    expect(evidence.relevanceStatus).toBe("pending");
    expect(evidence.structuredData).toMatchObject({
      proposalId: accepted.id,
      motive: "mentorship",
      outcome: "accepted",
    });

    const declined = decideProposal(awaitingOther(), candidateId, "declined");
    const declinedEvidence = recordConnectionOutcome(declined, "declined", {
      userId: proposerId,
    });
    expect(declinedEvidence.structuredData).toMatchObject({
      outcome: "declined",
    });
  });

  it("an outcome inconsistent with the proposal state is refused", () => {
    const accepted = decideProposal(awaitingOther(), candidateId, "accepted");
    expect(() =>
      recordConnectionOutcome(accepted, "declined", { userId: proposerId }),
    ).toThrowError(ValidationError);
    const declined = decideProposal(awaitingOther(), candidateId, "declined");
    expect(() =>
      recordConnectionOutcome(declined, "accepted", { userId: proposerId }),
    ).toThrowError(ValidationError);
    expect(() =>
      recordConnectionOutcome(proposed(), "accepted", { userId: proposerId }),
    ).toThrowError(ValidationError);
  });
});
