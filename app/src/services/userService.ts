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

export type PublicUserProfile = {
    userID: number;
    email: string;
    firstName: string;
    lastName: string;
    bio: string | null;
    profilePicture: string | null;
    roleName: string;
    preferredProgramName: string | null;
    accountStatus: string;
    followersCount: number;
    followingCount: number;
    isFollowing: boolean;
};

export type UserSearchResult = {
    userID: number;
    email: string;
    firstName: string;
    lastName: string;
    profilePicture: string | null;
    roleName: string;
    isFollowing: boolean;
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


    addAcademicProgram: async (programName: string): Promise<void> => {
        await api.post("/AcademicPrograms/AddProgram", {
            programName,
        });
    },

    editAcademicProgram: async (
        id: number,
        programName: string
    ): Promise<void> => {
        await api.put(`/AcademicPrograms/EditProgram/${id}`, {
            programName,
        });
    },

    deleteAcademicProgram: async (id: number): Promise<void> => {
        await api.delete(`/AcademicPrograms/DeleteProgram/${id}`);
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

    getProfile: async (userId: number): Promise<PublicUserProfile> => {
        const response = await api.get<PublicUserProfile>(
            `/Users/${userId}`
        );

        return response.data;
    },

    searchUsers: async (query: string): Promise<UserSearchResult[]> => {
        const response = await api.get<UserSearchResult[]>("/Users/Search", {
            params: { query },
        });

        return response.data;
    },

};

export default userService;
