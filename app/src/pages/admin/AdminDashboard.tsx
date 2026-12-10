import { useEffect, useState } from "react";
import {
    Users,
    UserCheck,
    UserX,
    Clock,
    Flag,
    Activity,
    RefreshCw,
} from "lucide-react";
import formatDateTime from "../../utils/formatDateTime";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { useNavigate } from "react-router-dom";
import adminService from "../../services/adminService";

import type {
    AdminUser,
    AdminReport,
    AdminAuditLog,
} from "../../types/admin";

type DashboardData = {
    users: AdminUser[];
    reports: AdminReport[];
    logs: AdminAuditLog[];
};

// function formatDate(date: string) {
//     return new Date(date).toLocaleString([], {
//         dateStyle: "medium",
//         timeStyle: "short",
//     });
// }

export default function AdminDashboard() {
    const [data, setData] = useState<DashboardData>({
        users: [],
        reports: [],
        logs: [],
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [users, reports, logs] = await Promise.all([
                adminService.getAllUsers(),
                adminService.getAllReports(),
                adminService.getAllAuditLogs(),
            ]);

            setData({ users, reports, logs });
        } catch (err) {
            console.error("Failed to load admin dashboard:", err);
            setError("Unable to load dashboard data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const countStatus = (items: { accountStatus: string }[], status: string) =>
        items.filter(
            item => item.accountStatus.toLowerCase() === status.toLowerCase()
        ).length;

    const pendingUsers = countStatus(data.users, "Pending");
    const approvedUsers = countStatus(data.users, "Approved");
    const suspendedUsers = countStatus(data.users, "Suspended");

    const pendingReports = data.reports.filter(
        report => report.status.toLowerCase() === "pending"
    ).length;

    const stats = [
        {
            title: "Total Users",
            value: data.users.length,
            icon: Users,
            description: "Registered accounts",
        },
        {
            title: "Pending Users",
            value: pendingUsers,
            icon: Clock,
            description: "Awaiting approval",
        },
        {
            title: "Approved Users",
            value: approvedUsers,
            icon: UserCheck,
            description: "Active accounts",
        },
        {
            title: "Suspended Users",
            value: suspendedUsers,
            icon: UserX,
            description: "Suspended accounts",
        },
        {
            title: "Pending Reports",
            value: pendingReports,
            icon: Flag,
            description: "Awaiting review",
        },
    ];

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
                <div className="ml-5">
                    <h1 className="text-2xl font-bold text-primary">
                        Overview
                    </h1>
                </div>

                <Button
                    onClick={loadDashboard}
                    className="flex items-center gap-2 mr-5"
                >
                    <RefreshCw size={16} />
                    Refresh
                </Button>
            </div>

            {/* Error */}
            {error && (
                <Card className="rounded-xl border-red-500/30 p-4">
                    <p className="text-sm text-red-500">{error}</p>
                    <button
                        onClick={loadDashboard}
                        className="mt-2 text-sm font-medium text-brand-red hover:underline"
                    >
                        Try again
                    </button>
                </Card>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3 ml-2 mr-2">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <Card
                            key={stat.title}
                            className="rounded-2xl p-5"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm text-secondary">
                                        {stat.title}
                                    </p>

                                    <p className="mt-2 text-3xl font-bold text-primary">
                                        {stat.value}
                                    </p>

                                    <p className="mt-1 text-xs text-secondary">
                                        {stat.description}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-brand-red/10 p-3 text-brand-red">
                                    <Icon size={22} />
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>

            {/* Quick Navigation */}    
            <Card className="rounded-2xl p-5">
                <select
                    defaultValue=""
                    onChange={(e) => {
                        if (e.target.value) {
                            navigate(e.target.value);
                        }
                    }}
                    className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-primary outline-none transition-colors focus:border-brand-red"
                >
                    <option value="" disabled>
                        Select an admin page...
                    </option>
                    <option value="/admin/users">User Management</option>
                    <option value="/admin/reports">Report Moderation</option>
                    <option value="/admin/events">Events Management</option>
                    <option value="/admin/programs">Academic Programs</option>
                    <option value="/admin/logs">Audit Logs</option>
                </select>
            </Card>

            {/* Recent Activity */}
            <Card className="rounded-2xl p-5">
                <div className="mb-5 flex items-center gap-2">
                    <Activity size={20} className="text-brand-red" />
                    <h2 className="text-lg font-semibold text-primary">
                        Recent Admin Activity
                    </h2>
                </div>

                {data.logs.length === 0 ? (
                    <p className="py-8 text-center text-sm text-secondary">
                        No admin activity recorded yet.
                    </p>
                ) : (
                    <div className="divide-y divide-border">
                        {data.logs.slice(0, 5).map((log) => (
                            <div
                                key={log.logID}
                                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0">
                                    <p className="font-medium text-primary">
                                        {log.action}
                                    </p>

                                    <p className="mt-1 text-sm text-secondary">
                                        By {log.userFirstName} {log.userLastName}
                                    </p>

                                    {log.details && (
                                        <p className="mt-1 text-sm text-secondary">
                                            {log.details}
                                        </p>
                                    )}
                                </div>

                                <span className="shrink-0 text-xs text-secondary">
                                    {formatDateTime(log.createdAt)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Overview */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card className="rounded-2xl p-5">
                    <h2 className="font-semibold text-primary">
                        User Management
                    </h2>
                    <p className="mt-2 text-sm text-secondary">
                        {pendingUsers} user(s) are waiting for account approval.
                    </p>
                </Card>

                <Card className="rounded-2xl p-5">
                    <h2 className="font-semibold text-primary">
                        Report Moderation
                    </h2>
                    <p className="mt-2 text-sm text-secondary">
                        {pendingReports} report(s) are waiting for review.
                    </p>
                </Card>
            </div>
        </div>
    );
}
