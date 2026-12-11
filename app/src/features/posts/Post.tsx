import { useEffect, useRef, useState } from "react";
import { Heart, MessageCircle, MoreHorizontal } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import { useNavigate } from "react-router-dom";

export type PostData = {
    id: number;
    userId: number;
    authorName: string;
    email: string;
    avatarUrl?: string | null;
    content: string | null;
    createdAt: string;
    imageUrl?: string | null;
    likesCount: number;
    commentsCount: number;
    isLiked: boolean;
    isOwn?: boolean;
    updatedAt?: string | null;
};

type PostProps = {
    post: PostData;
    onOpen: (postId: number) => void;
    onLike: (postId: number) => void;
    onComment: (postId: number) => void;
    onDelete: (postId: number) => void;
    onReport: (postId: number, reason: string) => void;
    onEdit: (post: PostData) => void;
    showCommentButton?: boolean;
    isClickable?: boolean;
    isAdmin?: boolean;
};

export default function Post({
    post,
    onOpen,
    onLike,
    onComment,
    onDelete,
    onReport,
    onEdit,
    isAdmin = false,
    showCommentButton = true,
    isClickable = true
}: PostProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [reportReason, setReportReason] = useState("");
    const [reportDetails, setReportDetails] = useState("");
    const [isImageOpen, setIsImageOpen] = useState(false);
    const navigate = useNavigate();

    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        if (!isImageOpen) return;

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsImageOpen(false);
            }
        };

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isImageOpen]);

    return (
        <article
            className={`p-4 ${isClickable ? "cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors" : ""}`}
            onClick={isClickable ? () => onOpen(post.id) : undefined}
        >
            {/* Author information */}
            <div className="flex items-start gap-3">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/profile/${post.userId}`);
                    }}
                    aria-label={`View ${post.authorName}'s profile`}
                    className="mt-1.5 rounded-full cursor-pointer"
                >
                    <Avatar
                        name={post.authorName}
                        src={post.avatarUrl}
                        size="lg"
                    />
                </button>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <div className="flex items-center gap-x-2 min-w-0">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/profile/${post.userId}`);
                                    }}
                                    className="font-bold text-foreground truncate hover:underline cursor-pointer"
                                >
                                    {post.authorName}
                                </button>

                                <span className="text-sm text-muted whitespace-nowrap">
                                    @{post.email}
                                </span>

                                <span className="text-sm text-muted whitespace-nowrap">
                                    · {post.createdAt}
                                    {post.updatedAt && " · (Edited)"}
                                </span>
                            </div>
                        </div>

                        <div className="relative" ref={menuRef} onClick={(e) => e.stopPropagation()}>
                            <button
                                type="button"
                                aria-label="More post options"
                                aria-expanded={isMenuOpen}
                                onClick={() => setIsMenuOpen((current) => !current)}
                                className="text-muted hover:text-foreground hover:bg-background rounded-full p-2 cursor-pointer transition-colors"
                            >
                                <MoreHorizontal size={20} />
                            </button>

                            {isMenuOpen && (
                                <div className="absolute right-0 bottom-full z-20 mb-0 w-40 rounded-xl border border-border bg-surface shadow-lg py-0">
                                    {post.isOwn ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsMenuOpen(false);
                                                    onEdit(post);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-neutral-100 rounded-t-xl dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                                            >
                                                Edit post
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsMenuOpen(false);
                                                    setIsDeleteConfirmOpen(true);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-foreground rounded-b-xl hover:bg-brand-red/10 hover:text-brand-red cursor-pointer transition-colors"
                                            >
                                                Delete post
                                            </button>
                                        </>
                                    ) : isAdmin ? (
                                        <>
                                            {isAdmin && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsMenuOpen(false);
                                                        setIsDeleteConfirmOpen(true);
                                                    }}
                                                    className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-brand-red/10 hover:text-brand-red rounded-t-xl cursor-pointer transition-colors"
                                                >
                                                    Delete post
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsMenuOpen(false);
                                                    setIsReportOpen(true);
                                                }}
                                                className={`w-full px-4 py-2 text-left text-sm text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors ${isAdmin ? "rounded-b-xl" : "rounded-xl"}`}
                                            >
                                                Report post
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsMenuOpen(false);
                                                setIsReportOpen(true);
                                            }}
                                            className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-neutral-100 rounded-xl dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                                        >
                                            Report post
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {post.content && (
                        <p className="text-foreground text-sm mt-1 whitespace-pre-wrap break-words">
                            {post.content}
                        </p>
                    )}

                    {/* Optional post image */}
                    {post.imageUrl && (
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="mt-3"
                        >
                            <img
                                src={post.imageUrl}
                                alt="Post attachment"
                                onClick={() => setIsImageOpen(true)}
                                className="w-full max-h-[450px] object-cover rounded-xl border border-border cursor-zoom-in"
                            />
                        </div>
                    )}

                    {/* Post actions */}
                    <div className="flex items-center gap-10 mt-4">
                        {/* Like Button */}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onLike(post.id);
                            }}
                            aria-label={post.isLiked ? "Unlike post" : "Like post"}
                            aria-pressed={post.isLiked}
                            className={`flex items-center gap-2 text-sm cursor-pointer transition-all duration-200 ${post.isLiked
                                ? "text-brand-red"
                                : "text-muted hover:text-brand-red hover:drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                                }`}
                        >
                            <Heart size={19} fill={post.isLiked ? "currentColor" : "none"} />
                            <span>{post.likesCount}</span>
                        </button>

                        {/* Comment Button */}
                        {showCommentButton && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onComment(post.id);
                                }}
                                aria-label="View comments"
                                className="flex items-center gap-2 text-sm text-muted hover:text-brand-blue hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.6)] cursor-pointer transition-all duration-200"
                            >
                                <MessageCircle size={19} />
                                <span>{post.commentsCount}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {isDeleteConfirmOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setIsDeleteConfirmOpen(false)}
                >
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-dialog-title"
                        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 id="delete-dialog-title" className="text-lg font-bold text-foreground">
                            Delete post?
                        </h2>

                        <p className="mt-2 text-sm text-muted">
                            Are you sure you want to delete this post? This action cannot be undone.
                        </p>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setIsDeleteConfirmOpen(false)}
                                className="rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    onDelete(post.id);
                                    setIsDeleteConfirmOpen(false);
                                }}
                                className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 cursor-pointer transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isReportOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setIsReportOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="report-dialog-title"
                        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 id="report-dialog-title" className="text-lg font-bold text-foreground">
                            Report post
                        </h2>

                        <p className="mt-2 text-sm text-muted">
                            Why are you reporting this post?
                        </p>

                        <select
                            value={reportReason}
                            onChange={(e) => setReportReason(e.target.value)}
                            className="mt-4 w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground outline-none focus:border-brand-red"
                        >
                            <option value="">Select a reason</option>
                            <option value="Spam">Spam</option>
                            <option value="Harassment or bullying">Harassment or bullying</option>
                            <option value="Inappropriate content">Inappropriate content</option>
                            <option value="False or misleading information">False or misleading information</option>
                            <option value="Other">Other</option>
                        </select>
                        {reportReason === "Other" && (
                            <textarea
                                value={reportDetails}
                                onChange={(e) => setReportDetails(e.target.value)}
                                placeholder="Please explain why you're reporting this post..."
                                rows={3}
                                maxLength={500}
                                className="mt-3 w-full resize-none rounded-xl border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted outline-none focus:border-brand-red"
                            />
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsReportOpen(false);
                                    setReportReason("");
                                    setReportDetails("");
                                }}
                                className="rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={!reportReason || (reportReason === "Other" && !reportDetails.trim())}
                                onClick={() => {
                                    const reason = reportReason === "Other"
                                        ? `Other: ${reportDetails.trim()}`
                                        : reportReason;

                                    onReport(post.id, reason);
                                    setIsReportOpen(false);
                                    setReportReason("");
                                    setReportDetails("");
                                }}
                                className="rounded-full bg-brand-red px-4 py-2 text-sm font-medium text-white hover:bg-brand-deep-red disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                            >
                                Submit report
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Enlarged post image */}
            {isImageOpen && post.imageUrl && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 cursor-pointer"
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsImageOpen(false);
                    }}
                >
                    <button
                        type="button"
                        aria-label="Close enlarged image"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsImageOpen(false);
                        }}
                        className="absolute top-5 right-5 text-white text-3xl cursor-pointer hover:text-neutral-300 transition-colors"
                    >
                        ×
                    </button>

                    <img
                        src={post.imageUrl}
                        alt="Enlarged post attachment"
                        onClick={(e) => e.stopPropagation()}
                        className="max-w-full max-h-[90vh] object-contain rounded-lg cursor-default"
                    />
                </div>
            )}
        </article>
    );
}
