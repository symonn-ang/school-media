import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    RefreshCw,
    Flag,
    MessageSquare,
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    Eye,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import Modal from "../../components/ui/Modal";
import axios from "axios";
import adminService from "../../services/adminService";
import type { AdminReport } from "../../types/admin";

type ReportFilter = "All" | "Pending" | "Resolved" | "Rejected";
type ReviewAction = "Resolved" | "Rejected";

function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const message = error.response?.data;

        if (typeof message === "string") return message;
        if (typeof message?.message === "string") return message.message;
    }

    return "Something went wrong. Please try again.";
}

function formatDate(date: string) {
    return new Date(date).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function getStatusStyle(status: string) {
    switch (status.toLowerCase()) {
        case "pending":
            return "bg-yellow-500/10 text-yellow-600";
        case "resolved":
            return "bg-green-500/10 text-green-600";
        case "rejected":
            return "bg-red-500/10 text-red-500";
        default:
            return "bg-surface text-secondary";
    }
}

export default function ReportsPage() {
    const [reports, setReports] = useState<AdminReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<ReportFilter>("All");

    const navigate = useNavigate();

    const [selectedReport, setSelectedReport] =
        useState<AdminReport | null>(null);

    const [reviewAction, setReviewAction] =
        useState<ReviewAction | null>(null);

    const loadReports = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await adminService.getAllReports();
            setReports(data);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    const filteredReports = useMemo(() => {
        const query = search.trim().toLowerCase();

        return reports.filter(report => {
            const matchesStatus =
                filter === "All" ||
                report.status.toLowerCase() === filter.toLowerCase();

            const content = [
                report.reason,
                report.reporterFirstName,
                report.reporterLastName,
                report.postContent,
                report.commentContent,
                report.targetType,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return matchesStatus && (!query || content.includes(query));
        });
    }, [reports, search, filter]);

    const counts = {
        total: reports.length,
        pending: reports.filter(r => r.status === "Pending").length,
        resolved: reports.filter(r => r.status === "Resolved").length,
        rejected: reports.filter(r => r.status === "Rejected").length,
    };

    const handleReview = async () => {
        if (!selectedReport || !reviewAction) return;

        try {
            setActionLoading(true);
            setError("");

            await adminService.reviewReport(
                selectedReport.reportID,
                reviewAction
            );

            setSelectedReport(null);
            setReviewAction(null);

            await loadReports();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionLoading(false);
        }
    };

    const reportContent = (report: AdminReport) => {
        if (report.targetType.toLowerCase() === "post") {
            return report.postContent || "Post content unavailable.";
        }

        return report.commentContent || "Comment content unavailable.";
    };

    const getReportedPostId = (report: AdminReport) => {
        return report.targetType.toLowerCase() === "post"
            ? report.postID
            : report.relatedPostID;
    };

    const handleViewReportedContent = (report: AdminReport) => {
        const postId = getReportedPostId(report);

        if (!postId) return;

        if (
            report.targetType.toLowerCase() === "comment" &&
            report.commentID
        ) {
            navigate(`/posts/${postId}?commentId=${report.commentID}`);
        } else {
            navigate(`/posts/${postId}`);
        }
    };

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
                <div className="ml-5">
                    <h1 className="text-2xl font-bold text-primary">
                        Overview
                    </h1>
                </div>

                <Button
                    onClick={loadReports}
                    className="flex items-center gap-2 mr-5"
                >
                    <RefreshCw size={16} />
                    Refresh
                </Button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 ml-2 mr-2">
                {[
                    { label: "Total Reports", value: counts.total, icon: Flag },
                    { label: "Pending", value: counts.pending, icon: Clock },
                    { label: "Resolved", value: counts.resolved, icon: CheckCircle },
                    { label: "Rejected", value: counts.rejected, icon: XCircle },
                ].map(stat => {
                    const Icon = stat.icon;

                    return (
                        <Card key={stat.label} className="rounded-xl p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-secondary">
                                        {stat.label}
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-primary">
                                        {stat.value}
                                    </p>
                                </div>

                                <Icon size={22} className="text-brand-red" />
                            </div>
                        </Card>
                    );
                })}
            </div>

            {/* Error */}
            {error && (
                <Card className="rounded-xl border-red-500/30 p-4">
                    <p className="text-sm text-red-500">{error}</p>
                </Card>
            )}

            {/* Search and filters */}
            <Card className="space-y-4 rounded-2xl p-4 ml-2 mr-2">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
                    />

                    <Input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search reports, reasons, or content..."
                        className="pl-10"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
                    {(["All", "Pending", "Resolved", "Rejected"] as ReportFilter[]).map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${filter === status
                                ? "bg-brand-red text-white"
                                : "bg-surface text-secondary hover:text-primary"
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </Card>

            {/* Report list */}
            <Card className="overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between border-b border-border p-4">
                    <h2 className="font-semibold text-primary">
                        Submitted Reports ({filteredReports.length})
                    </h2>
                    <Flag size={20} className="text-secondary" />
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : filteredReports.length === 0 ? (
                    <div className="p-12 text-center">
                        <Flag size={32} className="mx-auto text-secondary" />
                        <p className="mt-3 font-medium text-primary">
                            No reports found
                        </p>
                        <p className="mt-1 text-sm text-secondary">
                            There are no reports matching your search or filter.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-border">
                        {filteredReports.map(report => (
                            <div
                                key={report.reportID}
                                className="space-y-4 p-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        {report.targetType.toLowerCase() === "post" ? (
                                            <FileText size={18} className="text-brand-red" />
                                        ) : (
                                            <MessageSquare size={18} className="text-brand-red" />
                                        )}

                                        <span className="text-sm font-semibold text-primary">
                                            {report.targetType} Report
                                        </span>

                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(report.status)}`}>
                                            {report.status}
                                        </span>
                                    </div>

                                    <span className="text-xs text-secondary">
                                        {formatDate(report.createdAt)}
                                    </span>
                                </div>

                                <div>
                                    <p className="text-xs text-secondary">
                                        Reported by
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-primary">
                                        {report.reporterFirstName} {report.reporterLastName}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-surface p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                                        Reason for report
                                    </p>

                                    <p className="mt-2 text-sm text-primary">
                                        {report.reason}
                                    </p>

                                    <div className="mt-4 border-t border-border pt-3">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                                            Reported content
                                        </p>

                                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-primary">
                                            {reportContent(report)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-xs text-secondary">
                                        Report ID: #{report.reportID}
                                        {report.postID && ` · Post #${report.postID}`}
                                        {report.commentID && ` · Comment #${report.commentID}`}
                                    </p>

                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            variant="outline"
                                            disabled={!getReportedPostId(report)}
                                            onClick={() => handleViewReportedContent(report)}
                                        >
                                            <span className="flex items-center gap-1">
                                                <Eye size={15} />
                                                View Post
                                            </span>
                                        </Button>

                                        {report.status === "Pending" && (
                                            <>
                                                <Button
                                                    onClick={() => {
                                                        setSelectedReport(report);
                                                        setReviewAction("Resolved");
                                                    }}
                                                >
                                                    <span className="flex items-center gap-1">
                                                        <CheckCircle size={15} />
                                                        Resolve
                                                    </span>
                                                </Button>

                                                <Button
                                                    variant="outline"
                                                    onClick={() => {
                                                        setSelectedReport(report);
                                                        setReviewAction("Rejected");
                                                    }}
                                                >
                                                    <span className="flex items-center gap-1">
                                                        <XCircle size={15} />
                                                        Reject
                                                    </span>
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {report.reviewedAt && (
                                    <p className="text-xs text-secondary">
                                        Reviewed by {report.reviewerFirstName} {report.reviewerLastName}
                                        {" · "}
                                        {formatDate(report.reviewedAt)}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Review confirmation */}
            {selectedReport && reviewAction && (
                <Modal
                    isOpen={true}
                    onClose={() => {
                        if (!actionLoading) {
                            setSelectedReport(null);
                            setReviewAction(null);
                        }
                    }}
                    title={`${reviewAction} Report`}
                >
                    <div className="space-y-5">
                        <p className="text-sm text-secondary">
                            Are you sure you want to mark this report as{" "}
                            <strong>{reviewAction.toLowerCase()}</strong>?
                        </p>

                        <div className="rounded-xl bg-surface p-3">
                            <p className="text-sm font-semibold text-primary">
                                Report #{selectedReport.reportID}
                            </p>
                            <p className="mt-1 text-sm text-secondary">
                                {selectedReport.reason}
                            </p>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button
                                variant="outline"
                                disabled={actionLoading}
                                onClick={() => {
                                    setSelectedReport(null);
                                    setReviewAction(null);
                                }}
                            >
                                Cancel
                            </Button>

                            <Button
                                disabled={actionLoading}
                                onClick={handleReview}
                            >
                                {actionLoading ? "Processing..." : `Confirm ${reviewAction}`}
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}
