import api from "./api";
import type { LoginRequest, RegisterRequest, AuthResponse } from "../types/auth";
import type { User } from "../types/user";

const authService = {
    login: async (credentials: LoginRequest): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>(
            "/Users/Login",
            credentials
        );

        return response.data;
    },

    register: async (userData: RegisterRequest): Promise<User> => {
        const response = await api.post<User>(
            "/Users/Register",
            userData
        );

        return response.data;
    },

    getMe: async (): Promise<User> => {
        const response = await api.get<User>("/Users/Me");

        return response.data;
    },
};

export default authService;
