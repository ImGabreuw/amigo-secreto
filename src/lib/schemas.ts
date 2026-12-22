import { z } from "zod";

import { hasUniqueParticipantNames } from "./participant-names";

const participantName = z
  .string()
  .trim()
  .normalize()
  .min(1)
  .max(60)
  .refine((name) => !/[\p{Cc}\p{Cf}]/u.test(name));

const giftRule = z.string().trim().min(1).max(300);

export const drawSchema = z.object({
  participantNames: z
    .array(participantName)
    .min(3)
    .max(100)
    .refine(hasUniqueParticipantNames),
  giftRule,
});

export const drawTokenSchema = z.object({
  version: z.literal(1),
  participant: participantName,
  drawnParticipant: participantName,
  giftRule,
});

export type DrawTokenPayload = z.infer<typeof drawTokenSchema>;

export const encryptedTokenSchema = z
  .string()
  .min(32)
  .max(4096)
  .regex(
    /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/,
  );

export const passwordSchema = z.string().min(1).max(256);
