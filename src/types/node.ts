import type { NodeType } from "../enums/node-type";

export interface Node {
    id: number;
    latitude: number;
    longitude: number;
    type: typeof NodeType.METER ;
    createdAt: string;
    updatedAt: string;
    createdBy: string | null;
    updatedBy: string | null;
}