export default function formatDateTime(value: string | null): string {
    if (!value) return "—";

    const hasTimezone = /Z$|[+-]\d{2}:\d{2}$/.test(value);

    const date = new Date(
        hasTimezone ? value : `${value}Z`
    );

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Manila",
    });
}