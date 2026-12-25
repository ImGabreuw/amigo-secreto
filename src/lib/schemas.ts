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

export const drawTokenSchema = z
  .strictObject({
    participant: drawParticipantName,
    drawnParticipant: drawParticipantName,
    giftRule: drawGiftRule,
  })
  .refine(({ participant, drawnParticipant }) =>
    hasUniqueParticipantNames([participant, drawnParticipant]),
  );

export type DrawTokenPayload = z.infer<typeof drawTokenSchema>;

export const encryptedTokenSchema = z
  .string()
  // 29 bytes of overhead, 10 bytes of JSON syntax and 3–2160 data bytes.
  // Names need at most 3 bytes per UTF-16 code unit; JSON-escaped rules need 6.
  .min(56)
  .max(2932)
  .refine((token) => token.length % 4 !== 1 && !/[^A-Za-z0-9_-]/.test(token));

export const passwordSchema = z.string().min(1).max(256);
