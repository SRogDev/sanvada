import type { IntegrationProvider } from "../../application/integrations/ports";
import {
  type ExternalAction,
  ExternalActionSchema,
  type IntegrationResult,
} from "../../shared/schemas/integrations";

/**
 * Infrastructure: integrations — manual provider (pivot plan §§8.3,
 * 11, iteration 4). The no-provider default: the whole product works
 * with zero providers configured.
 *
 * It executes NOTHING externally. Every authorized action returns
 * `requires_manual_action` with instructions for the human step —
 * never a fake success. A future real provider registers in
 * `resolveIntegrationProvider` and implements the same port; the
 * core never changes.
 */
export class ManualIntegrationProvider implements IntegrationProvider {
  readonly providerName = "manual";

  async isAvailable(): Promise<boolean> {
    // The manual path is always available: it needs no account,
    // no key, and no network.
    return true;
  }

  async execute(action: ExternalAction): Promise<IntegrationResult> {
    const parsed = ExternalActionSchema.parse(action);
    return {
      status: "requires_manual_action",
      action: parsed.action,
      idempotencyKey: parsed.idempotencyKey,
      instructions:
        `No integration provider is configured, so Sanvada cannot ` +
        `perform "${parsed.action}" for you. Please do this step ` +
        `yourself outside Sanvada, then tell Sanvada the outcome so ` +
        `it can be recorded as evidence.`,
      reason: "No provider is configured for external actions.",
    };
  }
}

/**
 * The app never constructs an integration provider directly — it
 * resolves one. Today the manual provider is the only implementation
 * and the default: zero providers configured is a supported state,
 * not an error. A future provider registers here behind an explicit
 * opt-in (e.g. an env flag) — never silently.
 */
export function resolveIntegrationProvider(): IntegrationProvider {
  return new ManualIntegrationProvider();
}
