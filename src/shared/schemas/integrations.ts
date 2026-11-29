import { z } from "zod";

// Integration Foundation (pivot plan §§8, 11, iteration 4):
// provider-independent integration contracts. Zod is a first-class
// contract layer (PLAN §5); every boundary validates here.
// These schemas name NO provider: no vendor names, SDK types, or
// provider-specific concepts appear anywhere in this file — the
// interface covers single authorized external actions for concrete
// experiences only (plan §8.2). No concrete action names are
// registered here; the action vocabulary is an open decision (§13).

// An action name is a single, concrete, namespaced action
// (e.g. "example.external_action" in tests). A wildcard ("*" or
// "example.*") is a blanket authorization and is rejected —
// authorization is per-action and explicit, never blanket (§8.3).
export const ExternalActionNameSchema = z
  .string()
  .trim()
  .min(1)
  .refine((name) => !name.includes("*"), {
    message: "Action names must be concrete; wildcards are not allowed.",
  });

export const ExternalActionSchema = z.object({
  action: ExternalActionNameSchema,
  // Idempotency: a provider must treat two executions with the same
  // key as the same action — retrying must not repeat the side effect.
  idempotencyKey: z.string().uuid(),
  // Opaque parameters for the action. Providers validate what they
  // need; unknown params are never silently executed on.
  params: z.record(z.string(), z.unknown()),
});

const IntegrationResultBaseSchema = z.object({
  action: ExternalActionNameSchema,
  idempotencyKey: z.string().uuid(),
});

// A provider executed the action externally. `summary` describes what
// happened in plain language; `externalRef` is the provider's own
// reference, if it has one. The manual default NEVER returns this.
export const IntegrationExecutedSchema = IntegrationResultBaseSchema.extend({
  status: z.literal("executed"),
  summary: z.string().trim().min(1),
  externalRef: z.string().trim().min(1).optional(),
});

// No provider executed anything: the action needs a human step.
// `instructions` tell the person exactly what to do themselves.
// This is an honest non-execution, never a fake success.
export const IntegrationRequiresManualActionSchema =
  IntegrationResultBaseSchema.extend({
    status: z.literal("requires_manual_action"),
    instructions: z.string().trim().min(1),
    reason: z.string().trim().min(1),
  });

// The gate refused: no matching granted permission. The provider was
// never called.
export const IntegrationRefusedSchema = IntegrationResultBaseSchema.extend({
  status: z.literal("refused"),
  reason: z.string().trim().min(1),
});

// The provider exists but is currently unavailable.
export const IntegrationUnavailableSchema = IntegrationResultBaseSchema.extend({
  status: z.literal("unavailable"),
  reason: z.string().trim().min(1),
});

export const IntegrationResultSchema = z.discriminatedUnion("status", [
  IntegrationExecutedSchema,
  IntegrationRequiresManualActionSchema,
  IntegrationRefusedSchema,
  IntegrationUnavailableSchema,
]);

// One explicit, per-action authorization (plan §8.3: granular
// permissions, explicit authorization). A grant authorizes exactly
// one action for exactly one user; it says nothing about any other
// action. `expiresAt: null` means no expiry; `revoked` is how a
// grant is withdrawn. There is no blanket grant in this schema.
export const IntegrationPermissionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  action: ExternalActionNameSchema,
  grantedAt: z.string(),
  expiresAt: z.string().nullable(),
  revoked: z.boolean(),
});

export type ExternalAction = z.infer<typeof ExternalActionSchema>;
export type IntegrationResult = z.infer<typeof IntegrationResultSchema>;
export type IntegrationPermission = z.infer<typeof IntegrationPermissionSchema>;
