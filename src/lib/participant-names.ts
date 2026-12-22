export function normalizeParticipantName(name: string): string {
  return name
    .trim()
    .normalize()
    .replace(/\p{Zs}+/gu, " ");
}

export function splitParticipantNames(input: string): string[] {
  return input
    .split(/\r\n|[\r\n\u2028\u2029]/u)
    .map(normalizeParticipantName)
    .filter(Boolean);
}

export function formatParticipantName(name: string): string {
  return normalizeParticipantName(name).toLocaleUpperCase("pt-BR").normalize();
}

export function hasUniqueParticipantNames(names: readonly string[]): boolean {
  // Check both forms so distinct input spellings cannot share a displayed name.
  const lowercaseNames = names.map((name) =>
    normalizeParticipantName(name).toLocaleLowerCase("pt-BR").normalize(),
  );

  return (
    new Set(lowercaseNames).size === names.length &&
    new Set(names.map(formatParticipantName)).size === names.length
  );
}
