import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, CalendarDays } from "lucide-react";
import formatDateTime from "../../utils/formatDateTime";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import LoadingSpinner from "../../components/ui/LoadingSpinner";

import eventService from "../../services/eventService";
import type {
    SchoolEventResponse,
    SchoolEventInput,
    EventType,
} from "../../types/event";

const eventTypes: EventType[] = [
    "Academic",
    "SchoolEvent",
    "Announcement",
];

const emptyForm: SchoolEventInput = {
    title: "",
    description: "",
    eventType: "Academic",
};

function getErrorMessage(error: unknown): string {
    const apiError = error as {
        response?: {
            data?: {
                message?: string;
                title?: string;
            };
        };
    };

    return (
        apiError.response?.data?.message ||
        apiError.response?.data?.title ||
        "Something went wrong. Please try again."
    );
}

export default function EventsManagementPage() {
    const [events, setEvents] = useState<SchoolEventResponse[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const [editingEvent, setEditingEvent] =
        useState<SchoolEventResponse | null>(null);

    const [selectedEvent, setSelectedEvent] =
        useState<SchoolEventResponse | null>(null);

    const [form, setForm] = useState<SchoolEventInput>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const data = await eventService.getAllEvents();
            setEvents(data);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const filteredEvents = useMemo(() => {
        return events.filter((event) => {
            const matchesSearch =
                event.title.toLowerCase().includes(search.toLowerCase()) ||
                (event.description ?? "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "All" || event.eventType === filter;

            return matchesSearch && matchesFilter;
        });
    }, [events, search, filter]);

    const openAddModal = () => {
        setEditingEvent(null);
        setForm(emptyForm);
        setError("");
        setIsFormOpen(true);
    };

    const openEditModal = (event: SchoolEventResponse) => {
        setEditingEvent(event);
        setForm({
            title: event.title,
            description: event.description ?? "",
            eventType: event.eventType,
        });
        setError("");
        setIsFormOpen(true);
    };

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!form.title.trim()) {
            setError("Event title is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const eventData: SchoolEventInput = {
                title: form.title.trim(),
                description: form.description?.trim() || null,
                eventType: form.eventType,
            };

            if (editingEvent) {
                await eventService.editEvent(
                    editingEvent.eventID,
                    eventData
                );
            } else {
                await eventService.addEvent(eventData);
            }

            setIsFormOpen(false);
            setForm(emptyForm);
            setEditingEvent(null);

            await fetchEvents();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const openDeleteModal = (event: SchoolEventResponse) => {
        setSelectedEvent(event);
        setError("");
        setIsDeleteOpen(true);
    };

    const handleDelete = async () => {
        if (!selectedEvent) return;

        try {
            setDeleting(true);
            setError("");

            await eventService.deleteEvent(selectedEvent.eventID);

            setIsDeleteOpen(false);
            setSelectedEvent(null);

            await fetchEvents();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setDeleting(false);
        }
    };

    const getCategoryStyle = (type: EventType) => {
        switch (type) {
            case "Academic":
                return "bg-blue-500/10 text-blue-500";
            case "SchoolEvent":
                return "bg-purple-500/10 text-purple-500";
            case "Announcement":
                return "bg-orange-500/10 text-orange-500";
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4">
                <div className="ml-5">
                    <h1 className="text-2xl font-bold text-primary">
                        Overview
                    </h1>
                </div>

                <Button onClick={openAddModal} className="mr-5">
                    <span className="flex items-center gap-2">
                        <Plus size={18} />
                        Add Event
                    </span>
                </Button>
            </div>

            <Card className="p-4 space-y-4">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search events..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-background text-text-primary outline-none focus:border-brand-red"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
                    {["All", ...eventTypes].map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilter(type)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filter === type
                                    ? "bg-brand-red text-white cursor-pointer"
                                    : "bg-surface border border-border text-text-secondary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                                }`}
                        >
                            {type === "All"
                                ? "All Events"
                                : type === "SchoolEvent"
                                    ? "School Events"
                                    : type}
                        </button>
                    ))}
                </div>
            </Card>

            <div className="flex items-center justify-between ml-5">
                <h2 className="font-semibold text-text-primary">
                    Events ({filteredEvents.length})
                </h2>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : filteredEvents.length === 0 ? (
                <Card className="p-10 text-center">
                    <CalendarDays
                        size={36}
                        className="mx-auto text-text-secondary mb-3"
                    />
                    <p className="font-medium text-text-primary">
                        No events found
                    </p>
                    <p className="text-sm text-text-secondary mt-1">
                        Try changing your search or add a new event.
                    </p>
                </Card>
            ) : (
                <div className="space-y-0">
                    {filteredEvents.map((event) => (
                        <Card
                            key={event.eventID}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                    <h3 className="font-semibold text-text-primary">
                                        {event.title}
                                    </h3>

                                    <span
                                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${getCategoryStyle(event.eventType)}`}
                                    >
                                        {event.eventType === "SchoolEvent"
                                            ? "School Event"
                                            : event.eventType}
                                    </span>
                                </div>

                                <p className="text-sm text-text-secondary line-clamp-2">
                                    {event.description || "No description provided."}
                                </p>

                                <p className="text-xs text-text-secondary mt-2">
                                    Created by {event.creatorFirstName}{" "}
                                    {event.creatorLastName}
                                    {" · "}
                                    {formatDateTime(event.createdAt)}
                                </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <Button
                                    variant="outline"
                                    onClick={() => openEditModal(event)}
                                    className="hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                                >
                                    <span className="flex items-center gap-2">
                                        <Pencil size={15} />
                                        Edit
                                    </span>
                                </Button>

                                <Button
                                    variant="outline"
                                    onClick={() => openDeleteModal(event)}
                                    className="hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                                >
                                    <span className="flex items-center gap-2 text-red-500">
                                        <Trash2 size={15} />
                                        Delete
                                    </span>
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Add / Edit Event Modal */}
            <Modal
                isOpen={isFormOpen}
                onClose={() => {
                    if (!saving) setIsFormOpen(false);
                }}
                title={editingEvent ? "Edit Event" : "Add Event"}
            >
                <form onSubmit={handleSave} className="space-y-4">
                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-text-primary mb-1.5">
                            Event Title
                        </label>
                        <input
                            type="text"
                            maxLength={150}
                            value={form.title}
                            onChange={(e) =>
                                setForm({ ...form, title: e.target.value })
                            }
                            placeholder="Enter event title"
                            className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-text-primary outline-none focus:border-brand-red"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-primary mb-1.5">
                            Description
                        </label>
                        <textarea
                            maxLength={1000}
                            rows={4}
                            value={form.description ?? ""}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    description: e.target.value,
                                })
                            }
                            placeholder="Enter event description"
                            className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-text-primary outline-none focus:border-brand-red resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-primary mb-1.5">
                            Event Type
                        </label>
                        <select
                            value={form.eventType}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    eventType: e.target.value as EventType,
                                })
                            }
                            className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-text-primary outline-none focus:border-brand-red"
                        >
                            {eventTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type === "SchoolEvent"
                                        ? "School Event"
                                        : type}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsFormOpen(false)}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-2 rounded-lg bg-brand-red text-white font-medium hover:opacity-90 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : editingEvent
                                    ? "Save Changes"
                                    : "Create Event"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={isDeleteOpen}
                onClose={() => {
                    if (!deleting) setIsDeleteOpen(false);
                }}
                title="Delete Event"
            >
                <div className="space-y-4">
                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}

                    <p className="text-sm text-text-secondary">
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-text-primary">
                            {selectedEvent?.title}
                        </span>
                        ? This action cannot be undone.
                    </p>

                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteOpen(false)}
                            disabled={deleting}
                        >
                            Cancel
                        </Button>

                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="px-4 py-2 rounded-lg bg-red-600 text-white font-medium hover:opacity-90 disabled:opacity-50"
                        >
                            {deleting ? "Deleting..." : "Delete Event"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
