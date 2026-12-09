import { CalendarDays, ChevronRight } from "lucide-react";
import Card from "../../components/ui/Card";
import type { SchoolEventResponse, EventType } from "../../types/event";

type EventCardProps = {
    event: SchoolEventResponse;
    onViewDetails: (event: SchoolEventResponse) => void;
};

const categoryLabels: Record<EventType, string> = {
    Academic: "Academic",
    SchoolEvent: "School Event",
    Announcement: "Announcement",
};

const categoryStyles: Record<EventType, string> = {
    Academic: "bg-blue-500/10 text-blue-500",
    SchoolEvent: "bg-purple-500/10 text-purple-500",
    Announcement: "bg-amber-500/10 text-amber-500",
};

function formatDate(date: string) {
    return parseUtcDate(date).toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

function parseUtcDate(dateString: string): Date {
    const utcDateString = /(?:Z|[+-]\d{2}:\d{2})$/i.test(dateString)
        ? dateString
        : `${dateString}Z`;

    return new Date(utcDateString);
}

export default function EventCard({
    event,
    onViewDetails,
}: EventCardProps) {
    return (
        <Card className="p-5 hover:border-primary/40 transition-colors">
            <div className="flex items-start justify-between gap-3 mb-4">
                <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${categoryStyles[event.eventType]}`}
                >
                    {categoryLabels[event.eventType]}
                </span>

                <div className="flex items-center gap-1.5 text-xs text-muted shrink-0">
                    <CalendarDays size={14} />
                    <span>{formatDate(event.createdAt)}</span>
                </div>
            </div>

            <h2 className="text-lg font-bold text-foreground mb-2">
                {event.title}
            </h2>

            <p className="text-sm text-muted leading-relaxed whitespace-pre-line line-clamp-3">
                {event.description || "No additional details provided."}
            </p>

            <div className="flex justify-end mt-5 pt-4 border-t border-border">
                <button
                    type="button"
                    onClick={() => onViewDetails(event)}
                    className="flex items-center gap-1 text-sm font-semibold text-primary hover:opacity-80 transition-opacity cursor-pointer"
                >
                    View Details
                    <ChevronRight size={16} />
                </button>
            </div>
        </Card>
    );
}