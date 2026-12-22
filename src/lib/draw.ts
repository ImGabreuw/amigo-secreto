import { drawSchema } from "./schemas";
import { createAssignments } from "./draw-assignments";
import { encryptDrawToken } from "./token";

export type ParticipantLink = {
  name: string;
  token: string;
};

export async function createDraw(
  input: unknown,
  key: Uint8Array,
): Promise<ParticipantLink[]> {
  const { participantNames, giftRule } = drawSchema.parse(input);
  const assignments = createAssignments(participantNames);

  return Promise.all(
    participantNames.map(async (name) => {
      const drawnParticipant = assignments.get(name);
      if (!drawnParticipant) throw new Error("Missing assignment.");

      const token = await encryptDrawToken(
        { version: 1, participant: name, drawnParticipant, giftRule },
        key,
      );

      return { name, token };
    }),
  );
}
