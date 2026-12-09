import { CalendarDays } from "lucide-react";
import Modal from "../../components/ui/Modal";
import type { SchoolEventResponse, EventType } from "../../types/event";

type EventDetailsModalProps = {
    event: SchoolEventResponse | null;
    onClose: () => void;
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
    return parseUtcDate(date).toLocaleString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

function parseUtcDate(dateString: string): Date {
    const utcDateString = /(?:Z|[+-]\d{2}:\d{2})$/i.test(dateString)
        ? dateString
        : `${dateString}Z`;

    return new Date(utcDateString);
}

export default function EventDetailsModal({
    event,
    onClose,
}: EventDetailsModalProps) {
    return (
        <Modal
            isOpen={event !== null}
            onClose={onClose}
            title="Event Details"
            maxWidth="max-w-2xl"
        >
            {event && (
                <div>
                    <div className="mb-4">
                        <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${categoryStyles[event.eventType]}`}
                        >
                            {categoryLabels[event.eventType]}
                        </span>
                    </div>

                    <h3 className="text-2xl font-bold text-foreground mb-4">
                        {event.title}
                    </h3>

                    <div className="flex items-center gap-2 text-sm text-muted mb-6">
                        <CalendarDays size={16} />
                        <span>Posted {formatDate(event.createdAt)}</span>
                    </div>

                    <div className="border-t border-border pt-5">
                        <h4 className="text-sm font-semibold text-foreground mb-3">
                            Details
                        </h4>

                        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
                            {event.description || "No additional details provided."}
                        </p>
                    </div>
                </div>
            )}
        </Modal>
    );
}