export type User = {
    userID: number;
    email: string;
    firstName: string;
    lastName: string;
    bio: string | null;
    profilePicture: string | null;
    preferredProgramID: number | null;
    roleName: "Admin" | "Student" | "Teacher";
    accountStatus: "Pending" | "Approved" | "Rejected" | "Suspended";
};