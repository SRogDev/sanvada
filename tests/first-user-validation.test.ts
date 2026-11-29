import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { recordObservationAsEvidence } from "../src/domains/human-context/logic";
import { ValidationError } from "../src/shared/errors";
import {
  type FirstUserObservation,
  FirstUserObservationSchema,
  OBSERVATION_QUESTIONS,
  ObservationQuestionSchema,
} from "../src/shared/schemas/observations";

// Fictional ids used only in this test (never a real user).
const userId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const observationId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

function validObservation(
  overrides: Partial<FirstUserObservation> = {},
): FirstUserObservation {
  return {
    id: observationId,
    userId,
    question: "progressive_understanding",
    answer: "It noticed I keep returning to the same project idea.",
    observedAt: "2026-11-29T12:00:00.000Z",
    contextNote: "Noted after the second chat of the day.",
    ...overrides,
  };
}

describe("FirstUserObservation schema (pivot plan §11, iteration 6)", () => {
  it("accepts a valid observation for each of the 8 questions", () => {
    const questions = ObservationQuestionSchema.options;
    expect(questions).toHaveLength(8);
    for (const question of questions) {
      const parsed = FirstUserObservationSchema.safeParse(
        validObservation({ question }),
      );
      expect(parsed.success).toBe(true);
    }
  });

  it("gives every question distinct, non-empty question text", () => {
    const texts = Object.values(OBSERVATION_QUESTIONS);
    expect(texts).toHaveLength(8);
    expect(new Set(texts).size).toBe(8);
    for (const text of texts) {
      expect(text.trim().length).toBeGreaterThan(0);
    }
  });

  it("rejects an unknown question", () => {
    const parsed = FirstUserObservationSchema.safeParse(
      validObservation({ question: "did_it_cure_me" as never }),
    );
    expect(parsed.success).toBe(false);
  });

  it("rejects an empty or whitespace-only answer", () => {
    expect(
      FirstUserObservationSchema.safeParse(validObservation({ answer: "" }))
        .success,
    ).toBe(false);
    expect(
      FirstUserObservationSchema.safeParse(validObservation({ answer: "   " }))
        .success,
    ).toBe(false);
  });

  it("rejects a rating field: the protocol defines no rating scale (plan §13)", () => {
    const parsed = FirstUserObservationSchema.safeParse({
      ...validObservation(),
      rating: 4,
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects invalid ids and a missing userId", () => {
    expect(
      FirstUserObservationSchema.safeParse(
        validObservation({ id: "not-a-uuid" }),
      ).success,
    ).toBe(false);
    const { userId: _removed, ...withoutUser } = validObservation();
    expect(FirstUserObservationSchema.safeParse(withoutUser).success).toBe(
      false,
    );
  });

  it("allows omitting the optional structured note", () => {
    const { contextNote: _removed, ...withoutNote } = validObservation();
    const parsed = FirstUserObservationSchema.safeParse(withoutNote);
    expect(parsed.success).toBe(true);
  });
});

describe("recordObservationAsEvidence (reuses existing createEvidence)", () => {
  it("maps an observation to an Evidence record, no second store", () => {
    const observation = validObservation();
    const evidence = recordObservationAsEvidence(observation);
    expect(evidence.userId).toBe(userId);
    expect(evidence.sourceType).toBe("system_observation");
    expect(evidence.sourceId).toBe(observationId);
    expect(evidence.relevanceStatus).toBe("pending");
    expect(evidence.content).toContain("progressive_understanding");
    expect(evidence.content).toContain(observation.answer);
    expect(evidence.structuredData).toMatchObject({
      observationId,
      question: "progressive_understanding",
      observedAt: "2026-11-29T12:00:00.000Z",
      contextNote: "Noted after the second chat of the day.",
    });
  });

  it("does not mutate the input observation", () => {
    const observation = validObservation();
    const snapshot = { ...observation };
    recordObservationAsEvidence(observation);
    expect(observation).toEqual(snapshot);
  });

  it("refuses an invalid observation instead of recording it", () => {
    expect(() =>
      recordObservationAsEvidence(
        validObservation({ question: "not_a_question" as never }),
      ),
    ).toThrow(ValidationError);
    expect(() =>
      recordObservationAsEvidence(validObservation({ answer: "" })),
    ).toThrow(ValidationError);
  });
});

describe("observations.example.jsonl (fictional template, one per question)", () => {
  it("has exactly 8 valid observations, one per question, all labeled EXAMPLE", () => {
    const raw = readFileSync(
      "docs/first-user-validation/observations.example.jsonl",
      "utf8",
    );
    const lines = raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    expect(lines).toHaveLength(8);
    const questions = new Set<string>();
    for (const line of lines) {
      const parsed = FirstUserObservationSchema.safeParse(JSON.parse(line));
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        questions.add(parsed.data.question);
        expect(parsed.data.answer.startsWith("EXAMPLE (fictional):")).toBe(
          true,
        );
        expect(parsed.data.userId).toBe("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
      }
    }
    expect(questions.size).toBe(8);
  });
});
