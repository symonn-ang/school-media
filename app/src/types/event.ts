export type EventType = "Academic" | "SchoolEvent" | "Announcement";

export type SchoolEventResponse = {
    eventID: number;
    createdBy: number;
    creatorFirstName: string;
    creatorLastName: string;
    title: string;
    description: string | null;
    eventType: EventType;
    createdAt: string;
};

export type SchoolEventInput = {
    title: string;
    description: string | null;
    eventType: EventType;
};
