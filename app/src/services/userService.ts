import api from "./api";
import type { User } from "../types/user";

export type AcademicProgram = {
    programID: number;
    programName: string;
};

export type ProfileUpdateData = {
    firstName: string;
    lastName: string;
    bio: string | null;
    profilePicture: string | null;
    preferredProgramID: number | null;
};

const userService = {
    getMe: async (): Promise<User> => {
        const response = await api.get<User>("/Users/Me");
        return response.data;
    },

    updateMe: async (profileData: ProfileUpdateData): Promise<void> => {
        await api.put("/Users/Me", profileData);
    },

    getAcademicPrograms: async (): Promise<AcademicProgram[]> => {
        const response = await api.get<AcademicProgram[]>(
            "/AcademicPrograms/GetAllPrograms"
        );

        return response.data;
    },
    
    uploadProfilePicture: async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append("file", file);

        const response = await api.post<{ profilePicture: string }>(
            "/Users/Me/ProfilePicture",
            formData
        );

        return response.data.profilePicture;
    },
};

export default userService;
