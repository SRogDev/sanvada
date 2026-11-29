/**
 * Application: integrations (pivot plan §§8, 11, iteration 4).
 *
 * Provider-independent seam for single authorized external actions:
 *
 *   IntegrationProvider (port)
 *     └── ManualIntegrationProvider (infrastructure, the default)
 *           └── future providers register in
 *               src/infrastructure/integrations — never here.
 *
 * The rest of the app must never know which implementation answers.
 * Every execution goes through `executeAuthorizedAction`, which
 * refuses without a matching granted permission.
 */

export * from "./execute-authorized-action";
export * from "./ports";
