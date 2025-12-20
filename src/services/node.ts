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

export const createNode = async (
    latitude: number,
    longitude: number,
    type: string,
) => {
    const payload: {latitude: number, longitude: number, type: string} = {latitude, longitude, type};
    try {
        const response = await axios.post(`${env.be.url}/api/v1/nodes`, payload, {
            headers: getAuthHeaders()
        });
        
        if (response && response.data) {
            console.log(response.data);
            return response.data.data;
        } else {
            throw new Error("API did not return expected node data.")
        }
    } catch (error) {
        throw error;
    }
}

export const updateNode = async (
    id: number,
    latitude: number,
    longitude: number,
    type: string,
) => {
    const payload: {id: number, latitude: number, longitude: number, type: string} = {id, latitude, longitude, type};
    try {
        const response = await axios.put(`${env.be.url}/api/v1/nodes`, 
            payload,
            {
                headers: getAuthHeaders()
            }
        );
        return response.data.data;
    } catch (error) {
        throw error;
    }
}

export const getAllNodes = async () => {
    try {
        const response = await axios.get(`${env.be.url}/api/v1/nodes`, 
            { headers: getAuthHeaders() }
        );
        return response.data;
    } catch (error) {
        throw error;
    }
}

export const getNodeById = async (node_id: number) => {
    try {
        const response = await axios.get(`${env.be.url}/api/v1/nodes/${node_id}`,
            { headers: getAuthHeaders() }
        );
        return response.data;
    } catch (error) {
        throw error;
    }
}

export const deleteNode= async (id: number) => {
    try {
        const response = await axios.delete(`${env.be.url}/api/v1/nodes/${id}`,
            { headers: getAuthHeaders() }
        );
        return response.data.data;
    } catch (error) {
        throw error;
    }
}