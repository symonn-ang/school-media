import type { EventType } from "../../types/event";

export type EventCategory = "All" | EventType;

type EventCategoryFilterProps = {
    selectedCategory: EventCategory;
    onCategoryChange: (category: EventCategory) => void;
};

const categories: { label: string; value: EventCategory }[] = [
    { label: "All Events", value: "All" },
    { label: "Academic", value: "Academic" },
    { label: "School Events", value: "SchoolEvent" },
    { label: "Announcements", value: "Announcement" },
];

export default function EventCategoryFilter({
    selectedCategory,
    onCategoryChange,
}: EventCategoryFilterProps) {
    return (
        <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
                <button
                    key={category.value}
                    type="button"
                    onClick={() => onCategoryChange(category.value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer 
                    ${selectedCategory === category.value
                            ? "bg-primary text-foreground"
                            : "bg-background text-muted hover:text-foreground hover:bg-border"
                        }`}
                >
                    {category.label}
                </button>
            ))}
        </div>
    );
}