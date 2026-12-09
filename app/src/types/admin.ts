export type AdminUser = {
    userID: number;
    email: string;
    firstName: string;
    lastName: string;
    profilePicture: string | null;
    preferredProgramID: number | null;
    preferredProgramName: string | null;
    roleName: string;
    accountStatus: string;
    createdAt: string;
};

export type AdminReport = {
    reportID: number;
    reporterID: number;
    reporterFirstName: string;
    reporterLastName: string;
    targetType: string;
    postID: number | null;
    postContent: string | null;
    commentID: number | null;
    commentContent: string | null;
    relatedPostID: number | null;
    reason: string;
    status: string;
    reviewedBy: number | null;
    reviewerFirstName: string | null;
    reviewerLastName: string | null;
    createdAt: string;
    reviewedAt: string | null;
};

export type AdminAuditLog = {
    logID: number;
    userID: number;
    userFirstName: string;
    userLastName: string;
    action: string;
    details: string | null;
    createdAt: string;
};
