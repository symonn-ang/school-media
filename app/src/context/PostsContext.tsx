
import { createContext, useContext, useState, type ReactNode } from "react";
import type { PostData } from "../features/posts/Post";

export type CommentData = {
    id: number;
    postId: number;
    authorName: string;
    username: string;
    content: string;
    createdAt: string;
    isOwn?: boolean;
};

const mockPosts: PostData[] = [
    {
        id: 1,
        authorName: "Juan Dela Cruz",
        username: "juandelacruz",
        content: "Excited for the upcoming campus events! See you all there!",
        createdAt: "2h",
        likesCount: 12,
        commentsCount: 2,
        isLiked: false,
    },
    {
        id: 2,
        authorName: "Maria Santos",
        username: "mariasantos",
        content: "Just finished our group project. Finally some time to relax!",
        createdAt: "5h",
        likesCount: 24,
        commentsCount: 1,
        isLiked: true,
    },
    {
        id: 3,
        authorName: "Pedro Garcia",
        username: "pedrogarcia",
        content: "Anyone else excited about the activities happening this week?",
        createdAt: "1d",
        likesCount: 7,
        commentsCount: 0,
        isLiked: false,
    },
    {
        id: 4,
        authorName: "Pedro Garcia",
        username: "pedrogarcia",
        content: "Anyone else excited about the activities happening this week?",
        createdAt: "1d",
        likesCount: 7,
        commentsCount: 0,
        isLiked: false,
    },
    {
        id: 5,
        authorName: "Pedro Garcia",
        username: "pedrogarcia",
        content: "Anyone else excited about the activities happening this week?",
        createdAt: "1d",
        likesCount: 7,
        commentsCount: 0,
        isLiked: false,
    },
];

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
    addPost: (content: string) => void;
    toggleLike: (postId: number) => void;
    removePost: (postId: number) => void;
    addComment: (postId: number, content: string) => void;
    removeComment: (commentId: number, postId: number) => void;
};

const PostsContext = createContext<PostsContextType | undefined>(undefined);

export function PostsProvider({ children }: { children: ReactNode }) {
    const [posts, setPosts] = useState<PostData[]>(mockPosts);
    const [comments, setComments] = useState<Record<number, CommentData[]>>(mockComments);

    const addPost = (content: string) => {
        const newPost: PostData = {
            id: Date.now(),
            authorName: "HCDC Student",
            username: "student",
            content,
            createdAt: "now",
            likesCount: 0,
            commentsCount: 0,
            isLiked: false,
            isOwn: true,
        };

        setPosts((currentPosts) => [newPost, ...currentPosts]);
    };

    const toggleLike = (postId: number) => {
        setPosts((currentPosts) =>
            currentPosts.map((post) =>
                post.id === postId
                    ? {
                        ...post,
                        isLiked: !post.isLiked,
                        likesCount: post.likesCount + (post.isLiked ? -1 : 1),
                    }
                    : post
            )
        );
    };

    const removePost = (postId: number) => {
        setPosts((currentPosts) =>
            currentPosts.filter((post) => post.id !== postId)
        );

        setComments((currentComments) => {
            const updatedComments = { ...currentComments };
            delete updatedComments[postId];
            return updatedComments;
        });
    };

    const addComment = (postId: number, content: string) => {
        const newComment: CommentData = {
            id: Date.now(),
            postId,
            authorName: "HCDC Student",
            username: "student",
            content,
            createdAt: "now",
            isOwn: true,
        };

        setComments((currentComments) => ({
            ...currentComments,
            [postId]: [...(currentComments[postId] ?? []), newComment],
        }));

        setPosts((currentPosts) =>
            currentPosts.map((post) =>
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
            value={{ posts, comments, addPost, toggleLike, removePost, addComment, removeComment }}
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
