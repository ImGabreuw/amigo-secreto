import { z } from "zod";

import {
  hasUniqueParticipantNames,
  normalizeParticipantName,
  splitParticipantNames,
} from "./participant-names";

const participantName = z
  .string()
  .trim()
  .normalize()
  .min(1)
  .max(60)
  .refine((name) => !/[\p{Cc}\p{Cf}]/u.test(name));

// Keep the token schema compatible with previously issued links.
const drawParticipantName = z
  .string()
  .transform(normalizeParticipantName)
  .pipe(
    participantName.refine(
      (name) =>
        !/[\p{Cs}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/u.test(name),
    ),
  );

export const participantNamesSchema = z
  .array(drawParticipantName)
  .min(3)
  .max(100)
  .refine(hasUniqueParticipantNames);

const giftRule = z.string().trim().min(1).max(300);
const drawGiftRule = giftRule.refine(
  (rule) =>
    !/\p{Cs}/u.test(rule) &&
    /[^\p{White_Space}\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/u.test(
      rule,
    ),
);

export const drawSchema = z.object({
  participantNames: participantNamesSchema,
  giftRule: drawGiftRule,
});

export const drawFormSchema = z.object({
  participantNames: z
    .string()
    .max(8000)
    .transform(splitParticipantNames)
    .pipe(participantNamesSchema),
  giftRule: drawGiftRule,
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
