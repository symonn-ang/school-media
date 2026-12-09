import api from "./api";

export type UserFollow = {
    userID: number;
    email: string;
    firstName: string;
    lastName: string;
    profilePicture: string | null;
    roleName: string;
};

const followService = {
    followUser: async (userId: number): Promise<void> => {
        await api.post(`/Follows/FollowUser/${userId}`);
    },

    unfollowUser: async (userId: number): Promise<void> => {
        await api.delete(`/Follows/UnfollowUser/${userId}`);
    },

    getFollowers: async (userId: number): Promise<UserFollow[]> => {
        const response = await api.get<UserFollow[]>(
            `/Follows/GetFollowers/${userId}`
        );

        return response.data;
    },

    getFollowing: async (userId: number): Promise<UserFollow[]> => {
        const response = await api.get<UserFollow[]>(
            `/Follows/GetFollowing/${userId}`
        );

        return response.data;
    },
};

export default followService;