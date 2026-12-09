export type NotificationType =
    | "PostLiked"
    | "Commented"
    | "CommentLiked"
    | "Followed";

export type NotificationResponse = {
    notificationID: number;

    actorID: number;
    actorFirstName: string;
    actorLastName: string;
    actorProfilePicture: string | null;

    notificationType: NotificationType;

    postID: number | null;
    commentID: number | null;

    isRead: boolean;
    createdAt: string;
};

export type UnreadCountResponse = {
    unreadCount: number;
};
