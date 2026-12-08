import api from "./api";
import type { PostResponse } from "../types/post";

const postService = {
    getAllPosts: async (): Promise<PostResponse[]> => {
        const response = await api.get<PostResponse[]>("/Posts/GetAllPosts");
        return response.data;
    },

    getPost: async (id: number): Promise<PostResponse> => {
        const response = await api.get<PostResponse>(`/Posts/GetPost/${id}`);
        return response.data;
    },

    createPost: async (
        content: string,
        image: File | null
    ): Promise<PostResponse> => {
        const formData = new FormData();

        formData.append("Content", content);

        if (image) {
            formData.append("Image", image);
        }

        const response = await api.post<PostResponse>(
            "/Posts/AddPost",
            formData
        );

        return response.data;
    },

    updatePost: async (
        id: number,
        content: string,
        image: File | null,
        removeImage: boolean
    ): Promise<void> => {
        const formData = new FormData();

        formData.append("Content", content);
        formData.append("RemoveImage", String(removeImage));

        if (image) {
            formData.append("Image", image);
        }

        await api.put(`/Posts/EditPost/${id}`, formData);
    },

    likePost: async (postId: number): Promise<number> => {
        const response = await api.post<{ message: string; likeCount: number }>(
            `/Likes/LikePost/${postId}`
        );

        return response.data.likeCount;
    },

    unlikePost: async (postId: number): Promise<number> => {
        const response = await api.delete<{ message: string; likeCount: number }>(
            `/Likes/UnlikePost/${postId}`
        );

        return response.data.likeCount;
    },

    deletePost: async (id: number): Promise<void> => {
        await api.delete(`/Posts/DeletePost/${id}`);
    }
};

export default postService;
