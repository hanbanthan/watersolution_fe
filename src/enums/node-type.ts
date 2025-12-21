export const NodeType = {
    METER: "METER",
    VALVE: "VALVE"
} as const;
export type NodeType = (typeof NodeType)[keyof typeof NodeType];