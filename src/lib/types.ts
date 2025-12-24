export interface Participant {
    id: string
    name: string
    code: string
    drewName: string
    gameId: string
}

export interface Game {
    id: string
    createdAt: Date
    giftRule: string
    participants: Participant[]
}

export interface CreateGameInput {
    giftRule: string
    participantNames: string[]
}

export interface RevealInput {
    name: string
    code: string
}

export interface GamePublicInfo {
    id: string
    giftRule: string
    participantNames: string[]
}

export interface ParticipantWithCode {
    name: string
    code: string
}

export interface CreateGameResult {
    gameId: string
    participants: ParticipantWithCode[]
}
