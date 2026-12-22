import type { ParticipantLink } from "./draw";
import { formatParticipantName } from "./participant-names";

export function createParticipantMessage(
  participant: ParticipantLink,
  origin: string,
): string {
  const url = new URL("/reveal", origin);
  url.hash = participant.token;

  return `Olá, ${formatParticipantName(participant.name)}! 🎁\n\nChegou a hora do amigo secreto! Descubra quem você tirou:\n\n${url.toString()}\n\nEste link é só seu. Guarde a surpresa!`;
}
