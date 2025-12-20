import axios from "axios";
import { useAuthStore } from "../stores/auth-store";
import { env } from "../libs";

const getAuthHeaders = () => {
    const { accessToken } = useAuthStore.getState();
    if (!accessToken) throw new Error("User not authenticated");
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`,
    }
}

export const createEdge = async (
    nodeFromId: number,
    nodeToId: number,
    type: string,
) => {
    const payload: {nodeFromId: number, nodeToId: number, type: string} = {nodeFromId, nodeToId, type};
    try {
        const response = await axios.post(`${env.be.url}/api/v1/edges`, 
            payload,
            {
                headers: getAuthHeaders()
            },
        );

        if (response && response.data) {
            return response.data.data;
        } else {
            throw new Error("API did not return expected edge data.");
        }
    } catch (error) {
        throw error;
    }
}

export const deleteEdge = async (edge_id: number) => {
    try {
        await axios.delete(`${env.be.url}/api/v1/edges/${edge_id}`,
        {
            headers: getAuthHeaders(),
        });
    } catch (error) {
        throw error;
    }
}

export const updateEdge = async (
    id: number,
    nodeFromId: number,
    nodeToId: number,
    type: string,
) => {
    const payload: {id: number, nodeFromId: number, nodeToId: number, type: string} = {id, nodeFromId, nodeToId, type};
    try {
        const response = await axios.put(`${env.be.url}/api/v1/edges`,
            payload,
            {
                headers: getAuthHeaders(),
            },
        );
        return response.data.data;
    } catch (error) {
        throw error;
    }
}

export const getAllEdges = async () => {
    try {
        const response = await axios.get(`${env.be.url}/api/v1/edges`,
        {
            headers: getAuthHeaders(),
        });
        return response.data;
    } catch (error) {
        throw error;
    }
}

export const getEdgeById = async (edge_id: number) => {
    try {
        const response = await axios.get(`${env.be.url}/api/v1/edges/${edge_id}`,
        {
            headers: getAuthHeaders(),
        });
        return response.data;
    } catch (error) {
        throw error;
    }
}