import { create } from "zustand"; 
import axios from "axios";
import { env } from "../libs";

export interface UserInfo {
    user_id: number;
    role: string;
    username: string;
    email: string;
}

interface AuthState {
    accessToken: string|null;
    isAuthenticated: boolean;
    user: UserInfo | null;
    isLoading: boolean;
    setAccessToken: (token: string | null) => void;
    setUser: (user: UserInfo | null) => void;
    getUser: () => UserInfo | null;
    logout: () => void;
    clearAuth: () => void;
    setLoading: (loading: boolean) => void;
    checkAuthStatus: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
    accessToken: null,
    isAuthenticated: false,
    user: null,
    isLoading: true,

    setAccessToken: (token) => {
        const isAuthenticated = !!token;
        set({ accessToken: token, isAuthenticated });
        if (!isAuthenticated) {
            set({ user: null });
        }
    },

    setUser: (userInfo) => {
        set({ user: userInfo });
    },

    getUser: () => {
        const user = get().user;
        if (!user) {
            return null;
        }
        return {
            user_id: user.user_id,
            role: user.role,
            username: user.username,
            email: user.email,
        };
    },

    clearAuth: () => {
        set({ accessToken: null, isAuthenticated: false, user: null });
    },

    logout: () => {
        get().clearAuth();
    },

    setLoading: (loading) => {
        set({ isLoading: loading });
    },

    checkAuthStatus: async () => {
        if (!get().isLoading) return;;

        const accessToken  = get().accessToken;
        try {
            const response = await axios.get(`${env.be.url}/api/v1/auth/account`, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            console.log(response);

            const apiResponse = response.data as {
                status: number;
                data: { isAuthenticated: boolean, user: any}
            }

            if (apiResponse.status == 200 && apiResponse.data?.isAuthenticated) {
                set({
                    isAuthenticated: true,
                    user: apiResponse.data.user,
                    isLoading: false,
                });
            } else {
                throw new Error("Not authenticated");
            }
        } catch (error) {
            get().clearAuth();
        } finally {
            set({ isLoading: false });
        }
    },
}));

export const {
    setAccessToken,
    setUser,
    clearAuth,
    setLoading,
    checkAuthStatus,
} = useAuthStore.getState();