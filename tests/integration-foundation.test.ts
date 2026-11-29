import { describe, expect, it } from "vitest";
import { executeAuthorizedAction } from "../src/application/integrations/execute-authorized-action";
import type { IntegrationProvider } from "../src/application/integrations/ports";
import {
  grantPermission,
  isActionAuthorized,
  revokePermission,
} from "../src/domains/integrations/logic";
import type { IntegrationPermission } from "../src/domains/integrations/types";
import {
  ManualIntegrationProvider,
  resolveIntegrationProvider,
} from "../src/infrastructure/integrations/manual";
import {
  ExternalActionSchema,
  IntegrationPermissionSchema,
  IntegrationResultSchema,
} from "../src/shared/schemas/integrations";

// Pivot plan §§8, 11, iteration 4 — Composio Integration Foundation.
// Provider-independent seam + granular authorization + the no-provider
// default. No provider SDK, no keys, no network in any test here.
// The action names below are synthetic fixtures for the contract shape
// only — no concrete external action is registered or decided (plan §13).

const userId = "11111111-1111-4111-8111-111111111111";
const otherUserId = "22222222-2222-4222-8222-222222222222";
const ACTION = "example.external_action";
const OTHER_ACTION = "example.other_action";

function action(overrides: Record<string, unknown> = {}) {
  return {
    action: ACTION,
    idempotencyKey: "33333333-3333-4333-8333-333333333333",
    params: {},
    ...overrides,
  };
}

function granted(overrides: Partial<IntegrationPermission> = {}) {
  return grantPermission({
    id: "44444444-4444-4444-8444-444444444444",
    userId,
    action: ACTION,
    grantedAt: "2026-11-29T10:00:00.000Z",
    expiresAt: null,
    revoked: false,
    ...overrides,
  });
}

describe("integration contracts (Zod)", () => {
  it("accepts a well-formed external action", () => {
    expect(ExternalActionSchema.parse(action())).toMatchObject({
      action: ACTION,
    });
  });

  it("rejects a wildcard / blanket action", () => {
    expect(() => ExternalActionSchema.parse(action({ action: "*" }))).toThrow();
    expect(() =>
      ExternalActionSchema.parse(action({ action: "example.*" })),
    ).toThrow();
  });

  it("rejects an action without an idempotency key", () => {
    const { idempotencyKey: _dropped, ...noKey } = action();
    expect(() => ExternalActionSchema.parse(noKey)).toThrow();
  });

  it("accepts every result variant and rejects a fake success shape", () => {
    expect(
      IntegrationResultSchema.parse({
        status: "requires_manual_action",
        action: ACTION,
        idempotencyKey: "33333333-3333-4333-8333-333333333333",
        instructions: "Do this step yourself.",
        reason: "No provider is configured.",
      }),
    ).toMatchObject({ status: "requires_manual_action" });
    expect(
      IntegrationResultSchema.parse({
        status: "refused",
        action: ACTION,
        idempotencyKey: "33333333-3333-4333-8333-333333333333",
        reason: "No granted permission matches this action.",
      }),
    ).toMatchObject({ status: "refused" });
    // No variant may claim execution without saying what was executed.
    expect(() =>
      IntegrationResultSchema.parse({ status: "executed" }),
    ).toThrow();
  });

  it("rejects a permission grant with a wildcard action", () => {
    expect(() =>
      IntegrationPermissionSchema.parse({
        id: "44444444-4444-4444-8444-444444444444",
        userId,
        action: "*",
        grantedAt: "2026-11-29T10:00:00.000Z",
        expiresAt: null,
        revoked: false,
      }),
    ).toThrow();
  });
});

describe("permission model (domain, pure logic)", () => {
  it("authorizes the exact granted action for the same user", () => {
    expect(
      isActionAuthorized([granted()], {
        userId,
        action: ACTION,
        now: "2026-11-29T11:00:00.000Z",
      }),
    ).toBe(true);
  });

  it("refuses a different action, a different user, and an empty grant list", () => {
    const grants = [granted()];
    expect(
      isActionAuthorized(grants, {
        userId,
        action: OTHER_ACTION,
        now: "2026-11-29T11:00:00.000Z",
      }),
    ).toBe(false);
    expect(
      isActionAuthorized(grants, {
        userId: otherUserId,
        action: ACTION,
        now: "2026-11-29T11:00:00.000Z",
      }),
    ).toBe(false);
    expect(
      isActionAuthorized([], {
        userId,
        action: ACTION,
        now: "2026-11-29T11:00:00.000Z",
      }),
    ).toBe(false);
  });

  it("refuses a revoked grant and an expired grant", () => {
    expect(
      isActionAuthorized([revokePermission(granted())], {
        userId,
        action: ACTION,
        now: "2026-11-29T11:00:00.000Z",
      }),
    ).toBe(false);
    expect(
      isActionAuthorized([granted({ expiresAt: "2026-11-29T10:30:00.000Z" })], {
        userId,
        action: ACTION,
        now: "2026-11-29T11:00:00.000Z",
      }),
    ).toBe(false);
  });

  it("does not mutate its inputs when revoking", () => {
    const grant = granted();
    const revoked = revokePermission(grant);
    expect(revoked.revoked).toBe(true);
    expect(grant.revoked).toBe(false);
  });
});

describe("authorized execution (application gate)", () => {
  function recordingProvider(): IntegrationProvider & { calls: number } {
    const provider = {
      calls: 0,
      providerName: "recording",
      isAvailable: async () => true,
      execute: async () => {
        provider.calls += 1;
        return {
          status: "executed" as const,
          action: ACTION,
          idempotencyKey: "33333333-3333-4333-8333-333333333333",
          summary: "recorded execution",
        };
      },
    };
    return provider;
  }

  it("refuses without a matching grant and never calls the provider", async () => {
    const provider = recordingProvider();
    const result = await executeAuthorizedAction(
      { provider, grants: [] },
      { userId, action: action() },
    );
    expect(result.status).toBe("refused");
    expect(provider.calls).toBe(0);
  });

  it("refuses when the grant is for another action, without calling the provider", async () => {
    const provider = recordingProvider();
    const result = await executeAuthorizedAction(
      { provider, grants: [granted({ action: OTHER_ACTION })] },
      { userId, action: action() },
    );
    expect(result.status).toBe("refused");
    expect(provider.calls).toBe(0);
  });

  it("calls the provider exactly once when the grant matches", async () => {
    const provider = recordingProvider();
    const result = await executeAuthorizedAction(
      { provider, grants: [granted()] },
      { userId, action: action() },
    );
    expect(result.status).toBe("executed");
    expect(provider.calls).toBe(1);
  });
});

describe("manual provider — the no-provider default", () => {
  it("is available and never reports an execution", async () => {
    const provider = new ManualIntegrationProvider();
    expect(await provider.isAvailable()).toBe(true);
    const result = await provider.execute(action());
    expect(result.status).toBe("requires_manual_action");
    if (result.status === "requires_manual_action") {
      expect(result.instructions.length).toBeGreaterThan(0);
    }
  });

  it("resolves as the default provider with zero providers configured", () => {
    const provider = resolveIntegrationProvider();
    expect(provider.providerName).toBe("manual");
    expect(provider).toBeInstanceOf(ManualIntegrationProvider);
  });

  it("returns requires_manual_action — never a fake success — through the authorized gate", async () => {
    const result = await executeAuthorizedAction(
      { provider: resolveIntegrationProvider(), grants: [granted()] },
      { userId, action: action() },
    );
    expect(result.status).toBe("requires_manual_action");
  });
});
