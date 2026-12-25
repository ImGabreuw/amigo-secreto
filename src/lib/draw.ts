import { drawSchema } from "./schemas";
import { createAssignments } from "./draw-assignments";
import { encryptDrawToken } from "./token";

export type ParticipantLink = {
  name: string;
  token: string;
};

export function createDraw(input: unknown, key: Uint8Array): ParticipantLink[] {
  const { participantNames, giftRule } = drawSchema.parse(input);
  const assignments = createAssignments(participantNames);

  return participantNames.map((name) => {
    const drawnParticipant = assignments.get(name);
    if (!drawnParticipant) throw new Error("Missing assignment.");

    const token = encryptDrawToken(
      { participant: name, drawnParticipant, giftRule },
      key,
    );

    return { name, token };
  });
}
