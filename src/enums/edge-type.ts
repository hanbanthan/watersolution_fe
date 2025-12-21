export const EdgeType = {
    GOOD: "GOOD",
    MAINTENANCE: "MAINTENANCE"
} as const;
export type EdgeType = (typeof EdgeType)[keyof typeof EdgeType];