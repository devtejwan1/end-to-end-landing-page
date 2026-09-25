import { z } from "zod";
import { CANONICAL_EVENTS } from "./events";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const optionalText = z.preprocess(emptyToUndefined, z.string().min(1).max(128).optional());

export const attributionSchema = z
  .object({
    utmSource: optionalText,
    utmMedium: optionalText,
    utmCampaign: optionalText,
    utmTerm: optionalText,
    utmContent: optionalText,
    fbp: z.string().max(256).optional(),
    fbc: z.string().max(512).optional(),
  })
  .strict();

export const eventParamsSchema = z
  .object({
    contentId: optionalText,
    contentName: optionalText,
    contentType: optionalText,
    currency: z
      .string()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    value: z.number().nonnegative().optional(),
    numItems: z.number().int().positive().max(999).optional(),
    transactionId: optionalText,
  })
  .strict();

const FORBIDDEN_KEYS = ["email", "phone", "firstName", "lastName", "name", "address", "ip", "ipAddress"];

export const canonicalEventSchema = z
  .object({
    name: z.enum(CANONICAL_EVENTS),
    eventId: z.string().regex(/^[a-f0-9]{64}$/),
    occurredAt: z.string().datetime(),
    params: eventParamsSchema.optional(),
    attribution: attributionSchema.optional(),
  })
  .strict()
  .superRefine((event, ctx) => {
    const record = event as unknown as Record<string, unknown>;
    for (const key of FORBIDDEN_KEYS) {
      if (key in record) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Remove raw personal data field ${key}` });
      }
    }
    if (event.name === "Purchase") {
      if (!event.params?.transactionId) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["params", "transactionId"], message: "Purchase requires transactionId" });
      }
      if (!event.params?.currency) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["params", "currency"], message: "Purchase requires currency" });
      }
      if (event.params?.value === undefined) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["params", "value"], message: "Purchase requires value" });
      }
    }
  });

export type ParsedCanonicalEvent = z.infer<typeof canonicalEventSchema>;
