import { type Document } from "mongodb";
import { z } from "zod";

export interface IMatch {
    name: string;
    workspaceLink: string;
    events: string[];
    team: string[];
}

export const matchSchema = z.object({
    name: z.string(),
    participantsName: z.optional(z.array(z.string()))
});

export type MatchDocument = Document & IMatch;