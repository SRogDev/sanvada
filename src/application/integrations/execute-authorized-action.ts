import { isActionAuthorized } from "../../domains/integrations/logic";
import type { IntegrationPermission } from "../../domains/integrations/types";
import { ValidationError } from "../../shared/errors";
import {
  type ExternalAction,
  ExternalActionSchema,
  type IntegrationResult,
} from "../../shared/schemas/integrations";
import type { IntegrationProvider } from "./ports";

/**
 * Application gate: authorized execution (pivot plan §§8.3, 11,
 * iteration 4). The ONLY path that reaches a provider: the action is
 * validated, the permission is checked against the granted list, and
 * without a matching grant the call is refused and the provider is
 * never invoked. Authorization is per-action and explicit — never
 * blanket, never implicit.
 */

export interface ExecuteAuthorizedActionDeps {
  provider: IntegrationProvider;
  grants: IntegrationPermission[];
  /** ISO timestamp the check is evaluated at; defaults to now. */
  now?: string;
}

export interface ExecuteAuthorizedActionInput {
  userId: string;
  action: ExternalAction;
}

export async function executeAuthorizedAction(
  deps: ExecuteAuthorizedActionDeps,
  input: ExecuteAuthorizedActionInput,
): Promise<IntegrationResult> {
  const parsed = ExternalActionSchema.safeParse(input.action);
  if (!parsed.success) {
    throw new ValidationError(
      `Invalid external action: ${parsed.error.issues
        .map((issue) => issue.message)
        .join("; ")}`,
    );
  }
  const action = parsed.data;
  const authorized = isActionAuthorized(deps.grants, {
    userId: input.userId,
    action: action.action,
    now: deps.now ?? new Date().toISOString(),
  });
  if (!authorized) {
    return {
      status: "refused",
      action: action.action,
      idempotencyKey: action.idempotencyKey,
      reason:
        "No granted permission matches this action for this user. " +
        "Authorization is per-action and explicit.",
    };
  }
  return deps.provider.execute(action);
}
