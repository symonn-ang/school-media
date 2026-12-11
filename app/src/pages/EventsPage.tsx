import { useEffect, useState } from "react";
import { CalendarDays, Megaphone } from "lucide-react";

import Card from "../components/ui/Card";
import LoadingSpinner from "../components/ui/LoadingSpinner";

import EventCard from "../features/events/EventCard";
import EventCategoryFilter, {
    type EventCategory,
} from "../features/events/EventCategoryFilter";
import EventDetailsModal from "../features/events/EventDetailsModal";

import eventService from "../services/eventService";
import type { SchoolEventResponse } from "../types/event";

export default function EventsPage() {
    const [events, setEvents] = useState<SchoolEventResponse[]>([]);
    const [selectedCategory, setSelectedCategory] =
        useState<EventCategory>("All");

    const [selectedEvent, setSelectedEvent] =
        useState<SchoolEventResponse | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setIsLoading(true);
                setError("");

                const data = await eventService.getAllEvents();
                setEvents(data);
            } catch (err) {
                console.error("Failed to fetch events:", err);
                setError("Unable to load school events. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const filteredEvents = events.filter((event) => {
        if (selectedCategory === "All") return true;

        return event.eventType === selectedCategory;
    });

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Page Header */}
            <div>
                <div className="flex items-center gap-3 mb-2 mt-5">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                        <CalendarDays size={24} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-foreground">
                            HCDC Events
                        </h1>

                        <p className="text-sm text-muted">
                            Stay updated with the latest school activities and announcements.
                        </p>
                    </div>
                </div>
            </div>

            {/* Category Filters */}
            <Card className="rounded-xl p-4 ml-1 mr-1">
                <div className="flex items-center gap-2 mb-3">
                    <Megaphone size={18} className="text-muted" />

                    <h2 className="font-semibold text-foreground">
                        Discover Posts
                    </h2>
                </div>

                <EventCategoryFilter
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                />
            </Card>

            {/* Events List */}
            <div>
                <div className="flex items-center justify-between mb-4 ml-5">
                    <h2 className="font-bold text-foreground">
                        {selectedCategory === "All"
                            ? "All Events"
                            : selectedCategory === "SchoolEvent"
                                ? "School Events"
                                : selectedCategory === "Academic"
                                    ? "Academic Events"
                                    : "Announcements"}
                    </h2>

                    <span className="text-sm text-muted mr-5">
                        {filteredEvents.length}{" "}
                        {filteredEvents.length === 1 ? "event" : "events"}
                    </span>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-16">
                        <LoadingSpinner />
                    </div>
                ) : error ? (
                    <Card className="rounded-xl p-8 text-center">
                        <p className="text-sm text-red-500">{error}</p>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-4 text-sm font-semibold text-primary hover:underline cursor-pointer"
                        >
                            Reload Page
                        </button>
                    </Card>
                ) : filteredEvents.length === 0 ? (
                    <Card className="rounded-xl p-10 text-center">
                        <div className="flex justify-center mb-4">
                            <div className="p-4 rounded-full bg-background text-muted">
                                <CalendarDays size={28} />
                            </div>
                        </div>

                        <h3 className="font-semibold text-foreground mb-1">
                            No Events Found
                        </h3>

                        <p className="text-sm text-muted">
                            {selectedCategory === "All"
                                ? "There are currently no school events or announcements."
                                : "There are no events in this category yet."}
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-0">
                        {filteredEvents.map((event) => (
                            <EventCard
                                key={event.eventID}
                                event={event}
                                onViewDetails={setSelectedEvent}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Event Details */}
            <EventDetailsModal
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
            />
        </div>
    );
}