import { describe, expect, it } from "vitest";

import {
  assertValidAssignments,
  createAssignments,
} from "@/lib/draw-assignments";

const participants = ["Alice", "Bob", "Charlie", "Diana", "Evan", "Frank"];

describe("draw assignments", () => {
  it.each([3, 4, 5, 6, 100])(
    "creates one complete closed loop with %i participants",
    (size) => {
      const names = Object.freeze(
        Array.from({ length: size }, (_, index) => `Participant ${index}`),
      );

      for (let round = 0; round < 100; round++) {
        const assignments = createAssignments(names);

        expect(assignments.size).toBe(size);
        expect(new Set(assignments.keys())).toEqual(new Set(names));
        expect(new Set(assignments.values())).toEqual(new Set(names));

        // Walk the entire result from a different participant on each round.
        const start = names[round % size];
        const visited = new Set<string>();
        let current = start;

        for (let step = 0; step < size; step++) {
          expect(visited.has(current)).toBe(false);
          visited.add(current);

          const recipient = assignments.get(current)!;
          expect(recipient).not.toBe(current);
          current = recipient;
        }

        expect(current).toBe(start);
        expect(visited).toEqual(new Set(names));
      }
    },
  );

  it("rejects invalid or non-normalized participants before assigning", () => {
    expect(() => createAssignments(["A", "B"])).toThrow();
    expect(() => createAssignments(["A", "A", "C"])).toThrow();
    expect(() => createAssignments(["Ana", "Bruno", "ANA"])).toThrow();
    expect(() => createAssignments(["Ana", "Bruno", " Ana "])).toThrow();
    expect(() => createAssignments([" Ana ", "Bruno", "Camila"])).toThrow();
    expect(() => createAssignments(["Ana", "Bruno", "   "])).toThrow();
    expect(() => createAssignments(["Ana", "Bruno", "Cami\u200bla"])).toThrow();
    expect(() => createAssignments(["Ana", "Bruno", "x".repeat(61)])).toThrow();
    expect(() =>
      createAssignments(
        Array.from({ length: 101 }, (_, index) => `Participant ${index}`),
      ),
    ).toThrow();
    expect(() => createAssignments(["Straße", "Bruno", "STRASSE"])).toThrow();
  });

  it("accepts a complete closed loop", () => {
    const assignments = new Map([
      ["Alice", "Bob"],
      ["Bob", "Charlie"],
      ["Charlie", "Diana"],
      ["Diana", "Evan"],
      ["Evan", "Frank"],
      ["Frank", "Alice"],
    ]);

    expect(() =>
      assertValidAssignments(participants, assignments),
    ).not.toThrow();
  });

  it.each([
    {
      scenario: "missing assignment",
      assignments: [
        ["Alice", "Bob"],
        ["Bob", "Charlie"],
        ["Charlie", "Diana"],
        ["Diana", "Evan"],
        ["Evan", "Frank"],
      ],
    },
    {
      scenario: "extra assignment",
      assignments: [
        ["Alice", "Bob"],
        ["Bob", "Charlie"],
        ["Charlie", "Diana"],
        ["Diana", "Evan"],
        ["Evan", "Frank"],
        ["Frank", "Alice"],
        ["Grace", "Alice"],
      ],
    },
    {
      scenario: "unknown giver",
      assignments: [
        ["Alice", "Bob"],
        ["Bob", "Charlie"],
        ["Charlie", "Diana"],
        ["Diana", "Evan"],
        ["Evan", "Frank"],
        ["Grace", "Alice"],
      ],
    },
    {
      scenario: "unknown recipient",
      assignments: [
        ["Alice", "Bob"],
        ["Bob", "Charlie"],
        ["Charlie", "Diana"],
        ["Diana", "Evan"],
        ["Evan", "Frank"],
        ["Frank", "Grace"],
      ],
    },
    {
      scenario: "self-assignment",
      assignments: [
        ["Alice", "Alice"],
        ["Bob", "Charlie"],
        ["Charlie", "Diana"],
        ["Diana", "Evan"],
        ["Evan", "Frank"],
        ["Frank", "Bob"],
      ],
    },
    {
      scenario: "independent loops",
      assignments: [
        ["Alice", "Bob"],
        ["Bob", "Charlie"],
        ["Charlie", "Alice"],
        ["Diana", "Evan"],
        ["Evan", "Frank"],
        ["Frank", "Diana"],
      ],
    },
    {
      scenario: "duplicate recipient and open chain",
      assignments: [
        ["Alice", "Bob"],
        ["Bob", "Charlie"],
        ["Charlie", "Diana"],
        ["Diana", "Evan"],
        ["Evan", "Frank"],
        ["Frank", "Charlie"],
      ],
    },
  ])("rejects $scenario", ({ assignments }) => {
    expect(() =>
      assertValidAssignments(
        participants,
        new Map(assignments.map(([giver, recipient]) => [giver, recipient])),
      ),
    ).toThrow();
  });
});
