import type {
  ExternalAction,
  IntegrationPermission,
  IntegrationResult,
} from "@/shared/schemas/integrations";

// Domain: integrations — permission model (pivot plan §§8, 11,
// iteration 4). Domain types only; no provider names, no SDKs, no I/O.
// A permission authorizes exactly one action for exactly one user.

export type { ExternalAction, IntegrationPermission, IntegrationResult };

export interface AuthorizationCheck {
  userId: string;
  action: string;
  /** ISO timestamp the check is evaluated at (caller-supplied). */
  now: string;
}
