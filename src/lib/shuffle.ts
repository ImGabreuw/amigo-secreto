import { randomInt } from "node:crypto";

/**
 * A random single cycle: each participant gives and receives once.
 * Inputs must have been validated and normalized at the trust boundary.
 */
export function createAssignments(names: readonly string[]) {
  if (names.length < 3 || new Set(names).size !== names.length) {
    throw new Error("At least three unique participants are required.");
  }

  const shuffled = [...names];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const otherIndex = randomInt(index + 1);
    [shuffled[index], shuffled[otherIndex]] = [
      shuffled[otherIndex],
      shuffled[index],
    ];
  }

  return new Map(
    shuffled.map((name, index) => [
      name,
      shuffled[(index + 1) % shuffled.length],
    ]),
  );
}
