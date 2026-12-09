import { useEffect, useMemo, useState } from "react";
import { Search, ClipboardList, RefreshCw } from "lucide-react";

import Card from "../../components/ui/Card";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import adminService from "../../services/adminService";
import type { AdminAuditLog } from "../../types/admin";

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

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AdminAuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const fetchLogs = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await adminService.getAllAuditLogs();
            setLogs(data);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const filteredLogs = useMemo(() => {
        return logs.filter((log) => {
            const fullName =
                `${log.userFirstName} ${log.userLastName}`.toLowerCase();

            const matchesSearch =
                fullName.includes(search.toLowerCase()) ||
                log.action.toLowerCase().includes(search.toLowerCase()) ||
                (log.details ?? "").toLowerCase().includes(search.toLowerCase());

            const matchesFilter =
                filter === "All" || log.action === filter;

            return matchesSearch && matchesFilter;
        });
    }, [logs, search, filter]);

    const actionTypes = useMemo(
        () => [...new Set(logs.map((log) => log.action))],
        [logs]
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">
                        Audit Logs
                    </h1>
                    <p className="text-sm text-text-secondary mt-1">
                        Track administrative activities and system changes.
                    </p>
                </div>

                <button
                    onClick={fetchLogs}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border text-text-primary hover:bg-surface disabled:opacity-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="p-5">
                    <p className="text-sm text-text-secondary">
                        Total Audit Logs
                    </p>
                    <p className="text-3xl font-bold text-text-primary mt-2">
                        {logs.length}
                    </p>
                </Card>

                <Card className="p-5">
                    <p className="text-sm text-text-secondary">
                        Recorded Actions
                    </p>
                    <p className="text-3xl font-bold text-text-primary mt-2">
                        {actionTypes.length}
                    </p>
                </Card>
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
                        placeholder="Search by admin, action, or details..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-background text-text-primary outline-none focus:border-brand-red"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
                    {["All", ...actionTypes].map((action) => (
                        <button
                            key={action}
                            onClick={() => setFilter(action)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                                filter === action
                                    ? "bg-brand-red text-white"
                                    : "bg-surface border border-border text-text-secondary hover:text-text-primary"
                            }`}
                        >
                            {action === "All" ? "All Actions" : action}
                        </button>
                    ))}
                </div>
            </Card>

            <div className="flex items-center justify-between">
                <h2 className="font-semibold text-text-primary">
                    Activity History ({filteredLogs.length})
                </h2>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : error ? (
                <Card className="p-6 text-center space-y-3">
                    <p className="text-sm text-red-500">{error}</p>
                    <button
                        onClick={fetchLogs}
                        className="text-sm text-brand-red font-medium"
                    >
                        Try Again
                    </button>
                </Card>
            ) : filteredLogs.length === 0 ? (
                <Card className="p-10 text-center">
                    <ClipboardList
                        size={36}
                        className="mx-auto text-text-secondary mb-3"
                    />
                    <p className="font-medium text-text-primary">
                        No audit logs found
                    </p>
                    <p className="text-sm text-text-secondary mt-1">
                        Try changing your search or filter.
                    </p>
                </Card>
            ) : (
                <Card className="divide-y divide-border">
                    {filteredLogs.map((log) => (
                        <div
                            key={log.logID}
                            className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-text-primary">
                                        {log.userFirstName} {log.userLastName}
                                    </span>

                                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-brand-red/10 text-brand-red">
                                        {log.action}
                                    </span>
                                </div>

                                <p className="text-sm text-text-secondary mt-2">
                                    {log.details || "No additional details."}
                                </p>

                                <p className="text-xs text-text-secondary mt-2">
                                    User ID: {log.userID}
                                </p>
                            </div>

                            <p className="text-xs text-text-secondary shrink-0">
                                {new Date(log.createdAt).toLocaleString()}
                            </p>
                        </div>
                    ))}
                </Card>
            )}
        </div>
    );
}
