import type { EdgeType } from "../enums/edge-type";

export interface Edge {
    id: number;
    nodeFromId: number;
    nodeToId: number;
    type: typeof EdgeType.GOOD;
    createdAt: string;
    updatedAt: string;
    createdBy: string | null;
    updatedBy: string | null;
}