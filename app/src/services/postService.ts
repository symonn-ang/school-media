
import api from "./api";
import type { PostResponse, CommentResponse } from "../types/post";

const postService = {
    getAllPosts: async (): Promise<PostResponse[]> => {
        const response = await api.get<PostResponse[]>("/Posts/GetAllPosts");
        return response.data;
    },

    getForYouPosts: async (): Promise<PostResponse[]> => {
        const response = await api.get<PostResponse[]>("/Posts/GetForYouPosts");
        return response.data;
    },

    searchPosts: async (query: string): Promise<PostResponse[]> => {
        const response = await api.get<PostResponse[]>("/Posts/SearchPosts", {
            params: { query },
        });

        return response.data;
    },

    getCommentedPosts: async (): Promise<PostResponse[]> => {
        const response = await api.get<PostResponse[]>("/Posts/GetCommentedPosts");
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

    likeComment: async (commentId: number): Promise<number> => {
        const response = await api.post(
            `/CommentLikes/LikeComment/${commentId}`
        );

        return response.data.likeCount;
    },

    unlikeComment: async (commentId: number): Promise<number> => {
        const response = await api.delete(
            `/CommentLikes/UnlikeComment/${commentId}`
        );

        return response.data.likeCount;
    },

    getPostComments: async (postId: number): Promise<CommentResponse[]> => {
        const response = await api.get<CommentResponse[]>(
            `/Comments/GetPostComments/${postId}`
        );

        return response.data;
    },

    createComment: async (
        postId: number,
        content: string
    ): Promise<CommentResponse> => {
        const response = await api.post<CommentResponse>(
            `/Comments/AddComment/${postId}`,
            { content }
        );

        return response.data;
    },

    updateComment: async (
        commentId: number,
        content: string
    ): Promise<void> => {
        await api.put(`/Comments/EditComment/${commentId}`, { content });
    },

    deleteComment: async (commentId: number): Promise<void> => {
        await api.delete(`/Comments/DeleteComment/${commentId}`);
    },

    reportPost: async (
        postId: number,
        reason: string
    ): Promise<void> => {
        await api.post(`/Reports/ReportPost/${postId}`, { reason });
    },

    reportComment: async (
        commentId: number,
        reason: string
    ): Promise<void> => {
        await api.post(`/Reports/ReportComment/${commentId}`, { reason });
    },

    deletePost: async (id: number): Promise<void> => {
        await api.delete(`/Posts/DeletePost/${id}`);
    },

    adminDeletePost: async (id: number): Promise<void> => {
        await api.delete(`/Posts/AdminDeletePost/${id}`);
    },

    adminDeleteComment: async (id: number): Promise<void> => {
        await api.delete(`/Comments/AdminDeleteComment/${id}`);
    },
};

export default postService;
