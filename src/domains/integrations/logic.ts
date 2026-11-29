import { ValidationError } from "@/shared/errors";
import {
  ExternalActionNameSchema,
  IntegrationPermissionSchema,
} from "@/shared/schemas/integrations";
import type { UUID } from "@/shared/types";
import type { AuthorizationCheck, IntegrationPermission } from "./types";

/**
 * Domain logic: integrations — granular authorization (pivot plan
 * §§8.3, 11, iteration 4). Pure functions. No I/O, no provider, no
 * persistence. Inputs are never mutated.
 *
 * Rules (plan §8.3): authorization is per-action and explicit —
 * never blanket, never implicit. A grant authorizes exactly one
 * action for exactly one user. Execution without a matching granted
 * permission must be refused by the application gate.
 */

export interface GrantPermissionInput {
  id: UUID;
  userId: UUID;
  action: string;
  grantedAt: string;
  expiresAt: string | null;
}

export function grantPermission(
  input: GrantPermissionInput,
): IntegrationPermission {
  const parsed = IntegrationPermissionSchema.safeParse({
    ...input,
    revoked: false,
  });
  if (!parsed.success) {
    throw new ValidationError(
      `Invalid permission grant: ${parsed.error.issues
        .map((issue) => issue.message)
        .join("; ")}`,
    );
  }
  return parsed.data;
}

export function isActionAuthorized(
  grants: IntegrationPermission[],
  check: AuthorizationCheck,
): boolean {
  const action = ExternalActionNameSchema.safeParse(check.action);
  if (!action.success) return false;
  return grants.some(
    (grant) =>
      grant.userId === check.userId &&
      grant.action === action.data &&
      !grant.revoked &&
      (grant.expiresAt === null || grant.expiresAt > check.now),
  );
}

/** Revoking is the only way to withdraw a grant. Returns a new grant. */
export function revokePermission(
  grant: IntegrationPermission,
): IntegrationPermission {
  return { ...grant, revoked: true };
}
