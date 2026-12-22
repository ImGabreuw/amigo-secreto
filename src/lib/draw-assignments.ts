import { randomInt } from "node:crypto";

import { hasUniqueParticipantNames } from "./participant-names";

function assertUniqueParticipants(participants: readonly string[]): void {
  if (participants.length < 3 || !hasUniqueParticipantNames(participants)) {
    throw new Error("At least three unique participants are required.");
  }
}

function shuffleParticipants(participants: readonly string[]): string[] {
  const shuffled = [...participants];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const otherIndex = randomInt(index + 1);
    [shuffled[index], shuffled[otherIndex]] = [
      shuffled[otherIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

/**
 * Every participant must give and receive exactly once in a single closed loop.
 */
export function assertValidAssignments(
  participants: readonly string[],
  assignments: ReadonlyMap<string, string>,
): void {
  assertUniqueParticipants(participants);

  if (assignments.size !== participants.length) {
    throw new Error("The number of assignments must match the participants.");
  }

  const expected = new Set(participants);
  const visited = new Set<string>();
  const first = participants[0];
  let current = first;

  for (let step = 0; step < participants.length; step++) {
    if (visited.has(current)) {
      throw new Error(
        "An assignment revisits a participant before completing the draw.",
      );
    }

    const recipient = assignments.get(current);
    if (
      recipient === undefined ||
      !expected.has(recipient) ||
      recipient === current
    ) {
      throw new Error("A participant has an invalid assignment.");
    }

    visited.add(current);
    current = recipient;
  }

  if (current !== first) {
    throw new Error("The assignments must return to the first participant.");
  }
}

/**
 * Build a random single-cycle draw from validated and normalized participants.
 */
export function createAssignments(
  participants: readonly string[],
): ReadonlyMap<string, string> {
  assertUniqueParticipants(participants);

  const shuffled = shuffleParticipants(participants);
  const assignments = new Map(
    shuffled.map((participant, index) => [
      participant,
      shuffled[(index + 1) % shuffled.length],
    ]),
  );

  assertValidAssignments(participants, assignments);

  return assignments;
}
