export function formatParticipantName(name: string): string {
  return name.toLocaleUpperCase("pt-BR").normalize();
}

export function hasUniqueParticipantNames(names: readonly string[]): boolean {
  // Check both forms so distinct input spellings cannot share a displayed name.
  const lowercaseNames = names.map((name) =>
    name.toLocaleLowerCase("pt-BR").normalize(),
  );

  return (
    new Set(lowercaseNames).size === names.length &&
    new Set(names.map(formatParticipantName)).size === names.length
  );
}
