import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from "react";
import type { PostData } from "../features/posts/Post";
import type { PostResponse } from "../types/post";
import { useAuth } from "./AuthContext";
import postService from "../services/postService";

export type CommentData = {
    id: number;
    postId: number;
    authorName: string;
    username: string;
    content: string;
    createdAt: string;
    isOwn?: boolean;
};

const mockComments: Record<number, CommentData[]> = {
    1: [
        {
            id: 1,
            postId: 1,
            authorName: "Maria Santos",
            username: "mariasantos",
            content: "I'm excited too! Looking forward to seeing everyone there.",
            createdAt: "1h",
        },
        {
            id: 2,
            postId: 1,
            authorName: "Pedro Garcia",
            username: "pedrogarcia",
            content: "Hopefully we get some fun activities this year!",
            createdAt: "30m",
        },
    ],
    2: [
        {
            id: 3,
            postId: 2,
            authorName: "Juan Dela Cruz",
            username: "juandelacruz",
            content: "Congrats on finishing! Enjoy the break.",
            createdAt: "2h",
        },
    ],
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
    removePost: (postId: number) => Promise<void>;
    addComment: (postId: number, content: string) => void;
    removeComment: (commentId: number, postId: number) => void;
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

export function PostsProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();

    const [posts, setPosts] = useState<PostData[]>([]);
    const [comments, setComments] = useState<Record<number, CommentData[]>>(mockComments);
    const [postsLoading, setPostsLoading] = useState(true);
    const [postsError, setPostsError] = useState<string | null>(null);
    const likingPosts = useRef(new Set<number>());
    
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

    // Temporary local comment behavior until CommentsController is connected
    const addComment = (postId: number, content: string) => {
        const newComment: CommentData = {
            id: Date.now(),
            postId,
            authorName: `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim(),
            username: "",
            content,
            createdAt: "now",
            isOwn: true,
        };

        setComments(currentComments => ({
            ...currentComments,
            [postId]: [...(currentComments[postId] ?? []), newComment],
        }));

        setPosts(currentPosts =>
            currentPosts.map(post =>
                post.id === postId
                    ? { ...post, commentsCount: post.commentsCount + 1 }
                    : post
            )
        );
    };

    const removeComment = (commentId: number, postId: number) => {
        setComments(current => ({
            ...current,
            [postId]: (current[postId] ?? []).filter(
                comment => comment.id !== commentId
            ),
        }));

        setPosts(current =>
            current.map(post =>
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
                removePost,
                addComment,
                removeComment,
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
