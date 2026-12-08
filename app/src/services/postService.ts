
import api from "./api";
import type {
    PostResponse,
    CreatePostRequest,
    UpdatePostRequest
} from "../types/post";

const postService = {
    getAllPosts: async (): Promise<PostResponse[]> => {
        const response = await api.get<PostResponse[]>(
            "/Posts/GetAllPosts"
        );

        return response.data;
    },

    getPost: async (id: number): Promise<PostResponse> => {
        const response = await api.get<PostResponse>(
            `/Posts/GetPost/${id}`
        );

        return response.data;
    },

    createPost: async (postData: CreatePostRequest): Promise<PostResponse> => {
        const response = await api.post<PostResponse>(
            "/Posts/AddPost",
            postData
        );

        return response.data;
    },

    updatePost: async (
        id: number,
        postData: UpdatePostRequest
    ): Promise<void> => {
        await api.put(`/Posts/EditPost/${id}`, postData);
    },

    deletePost: async (id: number): Promise<void> => {
        await api.delete(`/Posts/DeletePost/${id}`);
    }
};

export default postService;
