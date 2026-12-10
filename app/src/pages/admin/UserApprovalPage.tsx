import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    RefreshCw,
    UserCheck,
    UserX,
    ShieldBan,
    RotateCcw,
    Users,
} from "lucide-react";
import axios from "axios";
import formatDateTime from "../../utils/formatDateTime";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import Modal from "../../components/ui/Modal";

import adminService from "../../services/adminService";
import type { AdminUser } from "../../types/admin";

type StatusFilter = "All" | "Pending" | "Approved" | "Rejected" | "Suspended";

function getErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.message
            ?? error.response?.data
            ?? "The request could not be completed.";
    }

    return "Something went wrong. Please try again.";
}

function getStatusStyle(status: string) {
    switch (status.toLowerCase()) {
        case "approved":
            return "bg-green-500/10 text-green-600";
        case "pending":
            return "bg-yellow-500/10 text-yellow-600";
        case "rejected":
            return "bg-red-500/10 text-red-500";
        case "suspended":
            return "bg-gray-500/10 text-secondary";
        default:
            return "bg-surface text-secondary";
    }
}

type ActionType = "approve" | "reject" | "suspend" | "reactivate";

export default function UserApprovalPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<StatusFilter>("All");

    const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
    const [selectedAction, setSelectedAction] = useState<ActionType | null>(null);

    const loadUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await adminService.getAllUsers();
            setUsers(data);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return users.filter((user) => {
            const matchesStatus =
                filter === "All" ||
                user.accountStatus.toLowerCase() === filter.toLowerCase();

            const fullName =
                `${user.firstName} ${user.lastName}`.toLowerCase();

            const matchesSearch =
                !query ||
                fullName.includes(query) ||
                user.email.toLowerCase().includes(query) ||
                user.preferredProgramName?.toLowerCase().includes(query);

            return matchesStatus && matchesSearch;
        });
    }, [users, search, filter]);

    const performAction = async () => {
        if (!selectedUser || !selectedAction) return;

        try {
            setActionLoading(true);
            setError("");

            const actions = {
                approve: adminService.approveUser,
                reject: adminService.rejectUser,
                suspend: adminService.suspendUser,
                reactivate: adminService.reactivateUser,
            };

            await actions[selectedAction](selectedUser.userID);

            setSelectedUser(null);
            setSelectedAction(null);

            await loadUsers();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionLoading(false);
        }
    };

    const actionDetails: Record<ActionType, {
        title: string;
        message: string;
        confirmText: string;
    }> = {
        approve: {
            title: "Approve Account",
            message: "This user will be allowed to access HCDC Social.",
            confirmText: "Approve",
        },
        reject: {
            title: "Reject Account",
            message: "This user account will be rejected.",
            confirmText: "Reject",
        },
        suspend: {
            title: "Suspend Account",
            message: "This user will lose access to HCDC Social.",
            confirmText: "Suspend",
        },
        reactivate: {
            title: "Reactivate Account",
            message: "This user will regain access to HCDC Social.",
            confirmText: "Reactivate",
        },
    };

    const stats = [
        { label: "Total", value: users.length },
        { label: "Pending", value: users.filter(u => u.accountStatus === "Pending").length },
        { label: "Approved", value: users.filter(u => u.accountStatus === "Approved").length },
        { label: "Suspended", value: users.filter(u => u.accountStatus === "Suspended").length },
    ];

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
                    onClick={loadUsers}
                    className="flex items-center gap-2 mr-5"
                >
                    <RefreshCw size={16} />
                    Refresh
                </Button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 ml-2 mr-2">
                {stats.map(stat => (
                    <Card key={stat.label} className="rounded-xl p-4">
                        <p className="text-sm text-secondary">{stat.label}</p>
                        <p className="mt-1 text-2xl font-bold text-primary">
                            {stat.value}
                        </p>
                    </Card>
                ))}
            </div>

            {/* Error */}
            {error && (
                <Card className="rounded-xl border-red-500/30 p-4">
                    <p className="text-sm text-red-500">{String(error)}</p>
                </Card>
            )}

            {/* Search and filter */}
            <Card className="space-y-4 rounded-2xl p-4 ml-2 mr-2">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
                    />
                    <Input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search name, email, or program..."
                        className="pl-10"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
                    {(["All", "Pending", "Approved", "Rejected", "Suspended"] as StatusFilter[]).map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${filter === status
                                    ? "bg-brand-red text-white cursor-pointer"
                                    : "dark:hover:bg-neutral-800 cursor-pointer hover:bg-neutral-100"
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </Card>

            {/* Users */}
            <Card className="overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between border-b border-border p-4">
                    <h2 className="font-semibold text-primary">
                        Registered Users ({filteredUsers.length})
                    </h2>
                    <Users size={20} className="text-secondary" />
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-12 text-center">
                        <Users size={32} className="mx-auto text-secondary" />
                        <p className="mt-3 font-medium text-primary">
                            No users found
                        </p>
                        <p className="mt-1 text-sm text-secondary">
                            Try changing your search or filter.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-border">
                        {filteredUsers.map(user => (
                            <div
                                key={user.userID}
                                className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-red/10 font-semibold text-brand-red">
                                        {user.firstName.charAt(0)}
                                        {user.lastName.charAt(0)}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-primary">
                                            {user.firstName} {user.lastName}
                                        </p>
                                        <p className="truncate text-sm text-secondary">
                                            {user.email}
                                        </p>
                                        <p className="mt-1 text-xs text-secondary">
                                            {user.preferredProgramName || "No program"} · {user.roleName} · Joined {formatDateTime(user.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(user.accountStatus)}`}>
                                        {user.accountStatus}
                                    </span>

                                    {user.accountStatus === "Pending" && (
                                        <div className="flex shrink-0 items-center gap-2">
                                            <Button
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setSelectedAction("approve");
                                                }}
                                                className="flex shrink-0 items-center gap-1 whitespace-nowrap"
                                            >
                                                <UserCheck size={15} />
                                                Approve
                                            </Button>

                                            <Button
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setSelectedAction("reject");
                                                }}
                                                variant="outline"
                                                className="flex shrink-0 items-center gap-1 whitespace-nowrap hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                                            >
                                                <UserX size={15} />
                                                Reject
                                            </Button>
                                        </div>
                                    )}

                                    {user.accountStatus === "Approved" && (
                                        <Button
                                            onClick={() => {
                                                setSelectedUser(user);
                                                setSelectedAction("suspend");
                                            }}
                                            variant="outline"
                                            className="flex items-center gap-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                                        >
                                            <ShieldBan size={15} />
                                            Suspend
                                        </Button>
                                    )}

                                    {user.accountStatus === "Suspended" && (
                                        <Button
                                            onClick={() => {
                                                setSelectedUser(user);
                                                setSelectedAction("reactivate");
                                            }}
                                            className="flex items-center gap-1"
                                        >
                                            <RotateCcw size={15} />
                                            Reactivate
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Confirmation modal */}
            {selectedUser && selectedAction && (
                <Modal
                    isOpen={true}
                    onClose={() => {
                        if (!actionLoading) {
                            setSelectedUser(null);
                            setSelectedAction(null);
                        }
                    }}
                    title={actionDetails[selectedAction].title}
                >
                    <div className="space-y-5">
                        <p className="text-sm text-secondary">
                            {actionDetails[selectedAction].message}
                        </p>

                        <div className="rounded-xl bg-surface p-3">
                            <p className="font-semibold text-primary">
                                {selectedUser.firstName} {selectedUser.lastName}
                            </p>
                            <p className="text-sm text-secondary">
                                {selectedUser.email}
                            </p>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button
                                variant="outline"
                                disabled={actionLoading}
                                onClick={() => {
                                    setSelectedUser(null);
                                    setSelectedAction(null);
                                }}
                            >
                                Cancel
                            </Button>

                            <Button
                                disabled={actionLoading}
                                onClick={performAction}
                            >
                                {actionLoading
                                    ? "Processing..."
                                    : actionDetails[selectedAction].confirmText}
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}
