import type {
  ExternalAction,
  IntegrationResult,
} from "../../shared/schemas/integrations";

/**
 * Application: integrations — provider-independent port (pivot plan
 * §§8, 11, iteration 4). Same pattern as the ExperienceSelectionModel
 * port: the rest of the app only sees this interface, and the
 * implementation lives in src/infrastructure. Nothing here names a
 * provider, an SDK, or a vendor concept.
 *
 * Contract a provider must implement:
 * - `providerName`: a stable, human-readable name (e.g. "manual").
 * - `isAvailable()`: true when the provider can be attempted right
 *   now. False means "unavailable", never a silent failure.
 * - `execute(action)`: perform ONE authorized external action and
 *   return an IntegrationResult. It must:
 *   - validate the action against its Zod schema before acting;
 *   - never claim `executed` for something it did not do — if a
 *     human step is needed, return `requires_manual_action` with
 *     instructions instead of a fake success;
 *   - honor `idempotencyKey`: two executions with the same key are
 *     the same action and must not repeat the side effect;
 *   - return `unavailable` (not throw) when the provider itself is
 *     down, so callers degrade gracefully.
 * - Error semantics: unexpected failures are thrown as errors and
 *   surface to the caller; refusal for lack of authorization is NOT
 *   the provider's job — the application gate
 *   (`executeAuthorizedAction`) refuses before the provider is ever
 *   called, so a provider may assume every action it receives was
 *   explicitly authorized.
 * - Scope: single authorized external actions for concrete
 *   experiences only. No workflow engine, no capability catalog,
 *   no universal automation (plan §8.2 — Sanvada must not become
 *   Polygrow).
 */
export interface IntegrationProvider {
  readonly providerName: string;
  isAvailable(): Promise<boolean>;
  execute(action: ExternalAction): Promise<IntegrationResult>;
}
