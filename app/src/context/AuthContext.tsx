import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import authService from "../services/authService";
import type { User } from "../types/user";
import type {
    AuthResponse,
    LoginRequest,
    RegisterRequest,
} from "../types/auth";

type AuthContextType = {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    register: (userData: RegisterRequest) => Promise<User>;
    logout: () => void;
    updateUser: (updatedFields: Partial<User>) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuthentication = async () => {
            const token = sessionStorage.getItem("authToken");

            if (!token) {
                setIsLoading(false);
                return;
            }

            try {
                const expiresAt = sessionStorage.getItem("tokenExpiresAt");

                if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
                    sessionStorage.removeItem("authToken");
                    sessionStorage.removeItem("tokenExpiresAt");
                    return;
                }

                const currentUser = await authService.getMe();

                if (currentUser.accountStatus !== "Approved") {
                    sessionStorage.removeItem("authToken");
                    sessionStorage.removeItem("tokenExpiresAt");
                    return;
                }

                setUser(currentUser);
            } catch {
                sessionStorage.removeItem("authToken");
                sessionStorage.removeItem("tokenExpiresAt");
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuthentication();
    }, []);

    const login = async (credentials: LoginRequest) => {
        const response: AuthResponse = await authService.login(credentials);

        if (response.user.accountStatus !== "Approved") {
            throw new Error("Your account is not approved.");
        }

        sessionStorage.setItem("authToken", response.token);
        sessionStorage.setItem("tokenExpiresAt", response.expiresAtUtc);

        setUser(response.user);
    };

    const register = async (userData: RegisterRequest) => {
        return await authService.register(userData);
    };

    const updateUser = (updatedFields: Partial<User>) => {
        setUser((currentUser) =>
            currentUser ? { ...currentUser, ...updatedFields } : null
        );
    };

    const logout = () => {
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("tokenExpiresAt");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: user !== null,
                isLoading,
                login,
                register,
                logout,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
}
