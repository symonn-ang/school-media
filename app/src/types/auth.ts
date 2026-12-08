import type { User } from "./user";

export type LoginRequest = {
    email: string;
    password: string;
};

export type RegisterRequest = {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    roleName: "Student" | "Teacher";
};

export type AuthResponse = {
    token: string;
    expiresAtUtc: string;
    user: User;
};