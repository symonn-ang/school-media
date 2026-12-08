import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from "react";
import type { PostData } from "../features/posts/Post";
import type { PostResponse, CommentResponse } from "../types/post";
import { useAuth } from "./AuthContext";
import postService from "../services/postService";

export type CommentData = {
    id: number;
    postId: number;
    userId: number;
    email: string;
    authorName: string;
    avatarUrl: string | null;
    content: string;
    createdAt: string;
    likesCount: number;
    isLiked: boolean;
    isOwn?: boolean;
};


type PostsContextType = {
    posts: PostData[];
    comments: Record<number, CommentData[]>;
    postsLoading: boolean;
    postsError: string | null;
    addPost: (content: string, image?: File | null) => Promise<void>;
    editPost: (
        postId: number,
        content: string,
        image: File | null,
        removeImage: boolean
    ) => Promise<void>;
    toggleLike: (postId: number) => Promise<void>;
    toggleCommentLike: (commentId: number, postId: number) => Promise<void>;
    removePost: (postId: number) => Promise<void>;
    reportPost: (postId: number, reason: string) => Promise<void>;
    loadComments: (postId: number) => Promise<void>;
    addComment: (postId: number, content: string) => Promise<void>;
    removeComment: (commentId: number, postId: number) => Promise<void>;
    editComment: (
        commentId: number,
        postId: number,
        content: string
    ) => Promise<void>;
    reportComment: (commentId: number, reason: string) => Promise<void>;
};

const PostsContext = createContext<PostsContextType | undefined>(undefined);

function formatPostDate(dateString: string): string {
    const utcDateString = /(?:Z|[+-]\d{2}:\d{2})$/i.test(dateString)
        ? dateString
        : `${dateString}Z`;

    const date = new Date(utcDateString);
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

    if (Number.isNaN(seconds) || seconds < 0) return "now";
    if (seconds < 60) return "now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d`;

    return date.toLocaleDateString();
}

function mapPost(response: PostResponse, currentUserId?: number): PostData {
    return {
        id: response.postID,
        userId: response.userID,
        authorName: `${response.firstName} ${response.lastName}`,
        email: response.email,
        avatarUrl: response.profilePicture,
        content: response.content,
        createdAt: formatPostDate(response.createdAt),
        imageUrl: response.imageURL,
        likesCount: response.likeCount,
        commentsCount: response.commentCount,
        isLiked: response.isLiked,
        isOwn: response.userID === currentUserId,
    };
}

function mapComment(
    response: CommentResponse,
    currentUserId?: number
): CommentData {
    return {
        id: response.commentID,
        postId: response.postID,
        userId: response.userID,
        email: response.email,
        authorName: `${response.firstName} ${response.lastName}`,
        avatarUrl: response.profilePicture,
        content: response.content,
        createdAt: formatPostDate(response.createdAt),
        likesCount: response.likeCount,
        isLiked: response.isLiked,
        isOwn: response.userID === currentUserId,
    };
}

export function PostsProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();

    const [posts, setPosts] = useState<PostData[]>([]);
    const [comments, setComments] = useState<Record<number, CommentData[]>>({});
    const [postsLoading, setPostsLoading] = useState(true);
    const [postsError, setPostsError] = useState<string | null>(null);
    const likingPosts = useRef(new Set<number>());
    const likingComments = useRef(new Set<number>());

    useEffect(() => {
        const loadPosts = async () => {
            try {
                setPostsLoading(true);
                setPostsError(null);

                const response = await postService.getAllPosts();

                setPosts(
                    response.map(post => mapPost(post, user?.userID))
                );
            } catch (error) {
                console.error("Failed to load posts:", error);
                setPostsError("Unable to load posts. Please try again.");
            } finally {
                setPostsLoading(false);
            }
        };

        loadPosts();
    }, [user?.userID]);

    // Create a post through the API
    const addPost = async (content: string, image: File | null = null) => {
        const response = await postService.createPost(content, image);

        const newPost = mapPost(response, user?.userID);

        setPosts(currentPosts => [
            newPost,
            ...currentPosts.filter(post => post.id !== newPost.id),
        ]);
    };

    // Edit a post through the API
    const editPost = async (
        postId: number,
        content: string,
        image: File | null,
        removeImage: boolean
    ) => {
        await postService.updatePost(
            postId,
            content,
            image,
            removeImage
        );

        // Reload the updated post from the API.
        const updatedPost = await postService.getPost(postId);

        setPosts(currentPosts =>
            currentPosts.map(post =>
                post.id === postId
                    ? mapPost(updatedPost, user?.userID)
                    : post
            )
        );
    };

    const toggleLike = async (postId: number) => {
        // Prevent multiple simultaneous requests for the same post.
        if (likingPosts.current.has(postId)) return;

        const post = posts.find(p => p.id === postId);

        if (!post) return;

        likingPosts.current.add(postId);

        const wasLiked = post.isLiked;
        const newIsLiked = !wasLiked;

        // Update the UI immediately.
        setPosts(currentPosts =>
            currentPosts.map(p =>
                p.id === postId
                    ? {
                        ...p,
                        isLiked: newIsLiked,
                        likesCount: Math.max(
                            0,
                            p.likesCount + (newIsLiked ? 1 : -1)
                        ),
                    }
                    : p
            )
        );

        try {
            // Save the change in the database.
            const likeCount = newIsLiked
                ? await postService.likePost(postId)
                : await postService.unlikePost(postId);

            // Synchronize with the actual count returned by the API.
            setPosts(currentPosts =>
                currentPosts.map(p =>
                    p.id === postId
                        ? {
                            ...p,
                            isLiked: newIsLiked,
                            likesCount: likeCount,
                        }
                        : p
                )
            );
        } catch (error) {
            console.error("Failed to toggle like:", error);

            // Restore the previous state if the request fails.
            setPosts(currentPosts =>
                currentPosts.map(p =>
                    p.id === postId
                        ? {
                            ...p,
                            isLiked: wasLiked,
                            likesCount: post.likesCount,
                        }
                        : p
                )
            );
        } finally {
            likingPosts.current.delete(postId);
        }
    };

    const toggleCommentLike = async (
        commentId: number,
        postId: number
    ) => {
        if (likingComments.current.has(commentId)) return;

        const comment = (comments[postId] ?? [])
            .find(c => c.id === commentId);

        if (!comment) return;

        likingComments.current.add(commentId);

        const wasLiked = comment.isLiked;
        const newIsLiked = !wasLiked;

        // Update the UI immediately.
        setComments(currentComments => ({
            ...currentComments,
            [postId]: (currentComments[postId] ?? []).map(c =>
                c.id === commentId
                    ? {
                        ...c,
                        isLiked: newIsLiked,
                        likesCount: Math.max(
                            0,
                            c.likesCount + (newIsLiked ? 1 : -1)
                        ),
                    }
                    : c
            ),
        }));

        try {
            // Save the change in the database.
            const likeCount = newIsLiked
                ? await postService.likeComment(commentId)
                : await postService.unlikeComment(commentId);

            // Synchronize with the actual count from the API.
            setComments(currentComments => ({
                ...currentComments,
                [postId]: (currentComments[postId] ?? []).map(c =>
                    c.id === commentId
                        ? {
                            ...c,
                            isLiked: newIsLiked,
                            likesCount: likeCount,
                        }
                        : c
                ),
            }));
        } catch (error) {
            console.error("Failed to toggle comment like:", error);

            // Restore the previous state if the request fails.
            setComments(currentComments => ({
                ...currentComments,
                [postId]: (currentComments[postId] ?? []).map(c =>
                    c.id === commentId
                        ? {
                            ...c,
                            isLiked: wasLiked,
                            likesCount: comment.likesCount,
                        }
                        : c
                ),
            }));
        } finally {
            likingComments.current.delete(commentId);
        }
    };

    // Delete a post through the API
    const removePost = async (postId: number) => {
        await postService.deletePost(postId);

        setPosts(currentPosts =>
            currentPosts.filter(post => post.id !== postId)
        );

        setComments(currentComments => {
            const updatedComments = { ...currentComments };
            delete updatedComments[postId];
            return updatedComments;
        });
    };

    // Report a post through the API
    const reportPost = async (postId: number, reason: string) => {
        await postService.reportPost(postId, reason);
    };

    const reportComment = async (commentId: number, reason: string) => {
        await postService.reportComment(commentId, reason);
    };


    // Load comments for a specific post
    const loadComments = useCallback(async (postId: number) => {
        try {
            const response = await postService.getPostComments(postId);

            setComments(currentComments => ({
                ...currentComments,
                [postId]: response.map(comment =>
                    mapComment(comment, user?.userID)
                ),
            }));
        } catch (error) {
            console.error("Failed to load comments:", error);
            throw error;
        }
    }, [user?.userID]);


    // Create a comment through the API
    const addComment = async (postId: number, content: string) => {
        const response = await postService.createComment(postId, content);

        const newComment = mapComment(response, user?.userID);

        setComments(currentComments => ({
            ...currentComments,
            [postId]: [
                newComment,
                ...(currentComments[postId] ?? []),
            ],
        }));

        setPosts(currentPosts =>
            currentPosts.map(post =>
                post.id === postId
                    ? { ...post, commentsCount: post.commentsCount + 1 }
                    : post
            )
        );
    };

    const editComment = async (
        commentId: number,
        postId: number,
        content: string
    ) => {
        await postService.updateComment(commentId, content);

        setComments(currentComments => ({
            ...currentComments,
            [postId]: (currentComments[postId] ?? []).map(comment =>
                comment.id === commentId
                    ? { ...comment, content }
                    : comment
            ),
        }));
    };

    // Delete a comment through the API
    const removeComment = async (commentId: number, postId: number) => {
        await postService.deleteComment(commentId);

        setComments(currentComments => ({
            ...currentComments,
            [postId]: (currentComments[postId] ?? []).filter(
                comment => comment.id !== commentId
            ),
        }));

        setPosts(currentPosts =>
            currentPosts.map(post =>
                post.id === postId
                    ? {
                        ...post,
                        commentsCount: Math.max(0, post.commentsCount - 1),
                    }
                    : post
            )
        );
    };

    return (
        <PostsContext.Provider
            value={{
                posts,
                comments,
                postsLoading,
                postsError,
                addPost,
                editPost,
                toggleLike,
                toggleCommentLike,
                removePost,
                reportPost,
                loadComments,
                addComment,
                removeComment,
                editComment,
                reportComment,
            }}
        >
            {children}
        </PostsContext.Provider>
    );
}

export function usePosts() {
    const context = useContext(PostsContext);

    if (!context) {
        throw new Error("usePosts must be used inside PostsProvider");
    }

    return context;
}
