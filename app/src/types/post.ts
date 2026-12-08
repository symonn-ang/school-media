export type PostResponse = {
    postID: number;
    userID: number;
    firstName: string;
    lastName: string;
    email: string; // Add this
    profilePicture: string | null;
    content: string | null;
    imageURL: string | null;
    likeCount: number;
    commentCount: number;
    isLiked: boolean;
    createdAt: string;
    updatedAt: string | null;
};

export type CreatePostRequest = {
    content: string | null;
    imageURL: string | null;
};

export type UpdatePostRequest = {
    content: string | null;
    imageURL: string | null;
};

export type CommentResponse = {
    commentID: number;
    postID: number;
    userID: number;
    email: string;
    firstName: string;
    lastName: string;
    profilePicture: string | null;
    content: string;
    likeCount: number;
    isLiked: boolean;
    createdAt: string;
    updatedAt: string | null;
};

export type CreateCommentRequest = {
    content: string;
};

export type UpdateCommentRequest = {
    content: string;
};