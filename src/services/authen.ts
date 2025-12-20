import axios from "axios";
import { env } from "../libs/index";
import { useAuthStore } from "../stores/auth-store";

const { setAccessToken } = useAuthStore.getState();

export const login = async (username: string, password: string) => {
    try {
        const payload: { password: string; username: string} = {username, password};
        const response = await axios.post(`${env.be.url}/api/v1/auth/login`, payload, {
            headers: { "Content-Type": "application/json" },
            withCredentials: true,
        });
        
        if (response && response.data && response.data.data && response.data.data.accessToken) {
            setAccessToken(response.data.data.accessToken);
        } else {
            throw new Error("Login failed: Invalid response from server.");
        }
    } catch (error) {
        throw error;
    }
};

export const logout = async () => {
    try {
        await axios.post(`${env.be.url}/api/v1/auth/logout`, {}, {
            withCredentials: true,
        });
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error;
        } else {
            throw new Error("Unknown error during backend logout API call");
        }
    }
}

export const register = async (username: string, email: string, password: string) => {
    try {
        const payload: {username: string, email: string, password: string; } = { username, email, password };

        await axios.post(`${env.be.url}/api/v1/register`, payload, {
            headers: { "Content-Type": "application/json" }
        });
    } catch (error) {
        throw error;
    }
}

export const refreshToken = async () => {
    try {
        const response = await axios.get(`${env.be.url}/api/v1/auth/refresh`, {
            withCredentials: true,
        });

        setAccessToken(response.data.accessToken);
    } catch (error: any) {
        throw error;
    }
}

export const forgotPassword = async (email: string) => {
    try {
        const payload: { email: string } = { email };
        await axios.post(`${env.be.url}/api/v1/auth/forgot-password`, payload, {
            headers: { "Content-Type": "application/json" },
        });
    } catch (error) {
        throw error;
    }
}


export const resetPassword = async (password: string, token: string) => {
    try {
        const payload: { password: string, token: string } = { password, token };
        await axios.post(`${env.be.url}/api/v1/auth/reset-password`, payload, {
            headers: { "Content-Type": "application/json" },
        });
    } catch (error) {
        throw error;
    }
}

