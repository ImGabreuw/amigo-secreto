/**
 * Shuffle algorithm that creates a Hamiltonian cycle.
 * Guarantees:
 * - Each person draws exactly one other person
 * - Each person is drawn by exactly one other person
 * - No one draws themselves
 * - Forms a single cycle (Hamiltonian)
 */
export function createHamiltonianShuffle(names: string[]): Map<string, string> {
    if (names.length < 2) {
        throw new Error("Precisa de pelo menos 2 participantes")
    }

    // Fisher-Yates shuffle to randomize the order
    const shuffled = [...names]
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
            ;[shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!]
    }

    // Create circular assignments (Hamiltonian cycle)
    // Person at index i draws person at index (i+1) % length
    const assignments = new Map<string, string>()
    for (let i = 0; i < shuffled.length; i++) {
        const giver = shuffled[i]!
        const receiver = shuffled[(i + 1) % shuffled.length]!
        assignments.set(giver, receiver)
    }

    // Validate the Hamiltonian cycle properties
    if (!validateHamiltonianCycle(assignments, names)) {
        throw new Error("Falha na validação do ciclo Hamiltoniano")
    }

    return assignments
}

/**
 * Validates that the assignments form a valid Hamiltonian cycle:
 * 1. Everyone gives to exactly one person
 * 2. Everyone receives from exactly one person
 * 3. No self-assignments
 * 4. Forms a single cycle that visits all nodes
 */
function validateHamiltonianCycle(
    assignments: Map<string, string>,
    names: string[]
): boolean {
    // Check that everyone is a giver
    if (assignments.size !== names.length) {
        return false
    }

    // Track receivers to ensure everyone receives exactly once
    const receivers = new Set<string>()

    for (const [giver, receiver] of assignments) {
        // Check no self-assignment
        if (giver === receiver) {
            return false
        }

        // Check receiver is a valid participant
        if (!names.includes(receiver)) {
            return false
        }

        // Check for duplicate receivers
        if (receivers.has(receiver)) {
            return false
        }
        receivers.add(receiver)
    }

    // Check that everyone receives
    if (receivers.size !== names.length) {
        return false
    }

    // Verify single cycle by traversing
    const visited = new Set<string>()
    let current = names[0]!

    // Iterate exactly names.length times
    let iterations = 0
    while (iterations < names.length) {
        if (visited.has(current)) {
            // Found a shorter cycle - not Hamiltonian
            return false
        }
        visited.add(current)
        current = assignments.get(current)!
        iterations++
    }

    // After n steps, we should be back at the start
    return current === names[0] && visited.size === names.length
}

/**
 * Generates a random 6-digit code
 */
export function generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString()
}

/**
 * Generates unique codes for a list of participants
 */
export function generateUniqueCodes(count: number): string[] {
    const codes = new Set<string>()
    while (codes.size < count) {
        codes.add(generateCode())
    }
    return Array.from(codes)
}
