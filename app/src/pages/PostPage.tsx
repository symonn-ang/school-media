import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Heart, MoreHorizontal, X } from "lucide-react";

import { usePosts } from "../context/PostsContext";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Post, { type PostData } from "../features/posts/Post";
import EditPostModal from "../features/posts/EditPostModal";

export default function PostPage() {
    const { postId } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const targetCommentId = searchParams.get("commentId");

    const {
        posts,
        comments,
        loadComments,
        addComment,
        removeComment,
        toggleLike,
        toggleCommentLike,
        removePost,
        editComment,
        editPost,
        reportComment
    } = usePosts();

    const { user } = useAuth();

    const [replyContent, setReplyContent] = useState("");
    const [commentsLoading, setCommentsLoading] = useState(true);
    const [commentsError, setCommentsError] = useState<string | null>(null);
    const [replyError, setReplyError] = useState<string | null>(null);
    const [openCommentMenuId, setOpenCommentMenuId] = useState<number | null>(null);
    const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState("");
    const [editError, setEditError] = useState<string | null>(null);
    const [editingPost, setEditingPost] = useState<PostData | null>(null);

    const [reportingCommentId, setReportingCommentId] = useState<number | null>(null);
    const [reportReason, setReportReason] = useState("");
    const [reportDetails, setReportDetails] = useState("");
    const [reportError, setReportError] = useState("");
    const [isSubmittingReport, setIsSubmittingReport] = useState(false);

    const post = posts.find((item) => item.id === Number(postId));

    const postComments = [...(comments[Number(postId)] ?? [])]
        .sort((a, b) => b.id - a.id);

    const replyTextareaRef = useRef<HTMLTextAreaElement>(null);
    const editTextareaRef = useRef<HTMLTextAreaElement>(null);

    // Automatically resize the reply textarea.
    useEffect(() => {
        const textarea = replyTextareaRef.current;
        if (!textarea) return;

        textarea.style.height = "80px";

        const newHeight = Math.min(textarea.scrollHeight, 250);
        textarea.style.height = `${newHeight}px`;
        textarea.style.overflowY = textarea.scrollHeight > 250 ? "auto" : "hidden";
    }, [replyContent]);

    // Automatically resize the edit textarea.
    useEffect(() => {
        const textarea = editTextareaRef.current;
        if (!textarea) return;

        textarea.style.height = "auto";

        const newHeight = Math.min(textarea.scrollHeight, 200);
        textarea.style.height = `${newHeight}px`;
        textarea.style.overflowY = textarea.scrollHeight > 200 ? "auto" : "hidden";
    }, [editContent, editingCommentId]);

    // Load comments when the post page opens.
    useEffect(() => {
        const fetchComments = async () => {
            if (!postId || !Number.isInteger(Number(postId)) || Number(postId) <= 0) {
                setCommentsLoading(false);
                return;
            }

            try {
                setCommentsLoading(true);
                setCommentsError(null);

                await loadComments(Number(postId));
            } catch (error) {
                console.error("Failed to load comments:", error);
                setCommentsError("Unable to load replies. Please try again.");
            } finally {
                setCommentsLoading(false);
            }
        };

        fetchComments();
    }, [postId, loadComments]);

    // Scroll to a specific comment when opened from a notification.
    useEffect(() => {
        if (commentsLoading || !targetCommentId) return;

        const commentId = Number(targetCommentId);

        if (!Number.isInteger(commentId) || commentId <= 0) return;

        const commentElement = document.getElementById(`comment-${commentId}`);

        if (commentElement) {
            commentElement.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }, [commentsLoading, comments, postId, targetCommentId]);

    // Submit a reply through the API.
    const handleReply = async () => {
        if (!replyContent.trim() || !post) return;

        try {
            setReplyError(null);

            await addComment(post.id, replyContent.trim());

            setReplyContent("");
        } catch (error) {
            console.error("Failed to add comment:", error);
            setReplyError("Unable to post your reply. Please try again.");
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await removePost(id);
            navigate("/");
        } catch (error) {
            console.error("Failed to delete post:", error);
            alert("Unable to delete this post. Please try again.");
        }
    };

    const handleReport = (id: number, reason: string) => {
        console.log("Reported post:", id, "Reason:", reason);
    };

    // Handle comment deletion.
    const handleDeleteComment = async (commentId: number) => {
        if (!post || !window.confirm("Delete this reply?")) return;

        try {
            await removeComment(commentId, post.id);
        } catch (error) {
            console.error("Failed to delete comment:", error);
            alert("Unable to delete this reply. Please try again.");
        }
    };

    const handleEditComment = async (commentId: number) => {
        if (!post || !editContent.trim()) return;

        try {
            setEditError(null);

            await editComment(commentId, post.id, editContent.trim());

            setEditingCommentId(null);
            setEditContent("");
        } catch (error) {
            console.error("Failed to edit comment:", error);
            setEditError("Unable to update your reply. Please try again.");
        }
    };

    const handleRetryComments = async () => {
        try {
            setCommentsLoading(true);
            setCommentsError(null);

            await loadComments(post!.id);
        } catch (error) {
            console.error("Failed to reload comments:", error);
            setCommentsError("Unable to load replies. Please try again.");
        } finally {
            setCommentsLoading(false);
        }
    };

    if (!post) {
        return (
            <Card className="p-8 text-center">
                <h3 className="text-lg font-bold text-foreground">
                    Post not found
                </h3>
                <p className="mt-2 text-sm text-muted">
                    This post may have been deleted or doesn't exist.
                </p>
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="mt-4 text-brand-red hover:underline cursor-pointer"
                >
                    Back to Home
                </button>
            </Card>
        );
    }

    const handleSaveEdit = async (
        content: string,
        image: File | null,
        removeImage: boolean
    ) => {
        if (!editingPost) return;

        await editPost(editingPost.id, content, image, removeImage);
    };

    const handleReportComment = async () => {
        if (!reportingCommentId) return;

        const reason = reportReason === "Other"
            ? reportDetails.trim()
            : reportReason;

        if (!reason) {
            setReportError("Please select a reason or provide details.");
            return;
        }

        try {
            setReportError("");
            setIsSubmittingReport(true);

            await reportComment(reportingCommentId, reason);

            setReportingCommentId(null);
            setReportReason("");
            setReportDetails("");
            alert("Comment reported successfully.");
        } catch (error) {
            console.error("Failed to report comment:", error);
            setReportError("Unable to report this comment. You may have already reported it.");
        } finally {
            setIsSubmittingReport(false);
        }
    };

    return (
        <div className="space-y-0">
            {/* Original post */}
            <Card>
                <Post
                    post={post}
                    onOpen={() => { }}
                    onLike={toggleLike}
                    onComment={() => { }}
                    onDelete={handleDelete}
                    onReport={handleReport}
                    onEdit={(selectedPost) => setEditingPost(selectedPost)}
                    showCommentButton={false}
                    isClickable={false}
                    isAdmin={user?.roleName === "Admin"}
                />
            </Card>

            {/* Reply composer */}
            <Card className="p-4">
                <div className="flex items-start gap-3">
                    <Avatar
                        name={`${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim()}
                        src={user?.profilePicture}
                        size="lg"
                    />

                    <div className="flex-1 min-w-0">
                        <textarea
                            ref={replyTextareaRef}
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            placeholder="Post your reply..."
                            maxLength={500}
                            rows={1}
                            className="w-full min-w-0 min-h-[80px] max-h-[250px] resize-none overflow-hidden bg-background text-foreground placeholder:text-muted outline-none py-2"
                        />

                        {replyError && (
                            <p className="text-sm text-red-500 mt-2">
                                {replyError}
                            </p>
                        )}
                    </div>
                </div>

                <div className="border-t border-border mt-4 pt-3 flex justify-end">
                    <Button
                        size="md"
                        className="w-24"
                        disabled={!replyContent.trim()}
                        onClick={handleReply}
                    >
                        Reply
                    </Button>
                </div>
            </Card>

            {/* Replies feed */}
            {commentsLoading ? (
                <Card className="p-8 text-center">
                    <p className="text-sm text-muted">Loading replies...</p>
                </Card>
            ) : commentsError ? (
                <Card className="p-8 text-center">
                    <p className="text-sm text-red-500">{commentsError}</p>
                    <button
                        type="button"
                        onClick={handleRetryComments}
                        className="mt-3 text-sm text-brand-red hover:underline cursor-pointer"
                    >
                        Try again
                    </button>
                </Card>
            ) : postComments.length === 0 ? (
                <Card className="p-8 text-center">
                    <h3 className="font-bold text-lg text-foreground">
                        No replies yet
                    </h3>
                    <p className="text-muted text-sm mt-2">
                        Be the first to reply to this post!
                    </p>
                </Card>
            ) : (
                <div className="space-y-0">
                    {postComments.map((comment) => (

                        <Card key={comment.id}>
                            <article
                                id={`comment-${comment.id}`}
                                className={`p-4 transition-colors ${Number(targetCommentId) === comment.id
                                    ? "bg-brand-red/5 ring-2 ring-inset ring-brand-red/40"
                                    : ""
                                    }`}
                            >
                                <div className="flex items-start gap-3">
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/profile/${comment.userId}`)}
                                        aria-label={`View ${comment.authorName}'s profile`}
                                        className="shrink-0 mt-1 cursor-pointer"
                                    >
                                        <Avatar
                                            name={comment.authorName}
                                            src={comment.avatarUrl}
                                            size="lg"
                                        />
                                    </button>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-x-2 min-w-0">
                                                <span className="font-bold text-foreground truncate">
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate(`/profile/${comment.userId}`)}
                                                        className="font-bold text-foreground truncate hover:underline cursor-pointer"
                                                    >
                                                        {comment.authorName}
                                                    </button>
                                                </span>

                                                <span className="text-sm text-muted whitespace-nowrap">
                                                    {comment.email}
                                                </span>

                                                <span className="text-sm text-muted whitespace-nowrap">
                                                    · {comment.createdAt}
                                                    {comment.updatedAt && " · (Edited)"}
                                                </span>
                                            </div>

                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    aria-label="Comment options"
                                                    aria-expanded={openCommentMenuId === comment.id}
                                                    onClick={() => setOpenCommentMenuId(
                                                        current => current === comment.id ? null : comment.id
                                                    )}
                                                    className="p-2 rounded-full text-muted hover:bg-neutral-100 hover:text-foreground dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                                                >
                                                    <MoreHorizontal size={20} />
                                                </button>

                                                {openCommentMenuId === comment.id && (
                                                    <div className="absolute right-0 bottom-full z-20 w-40 rounded-xl border border-border bg-surface shadow-lg">
                                                        {comment.isOwn ? (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setEditingCommentId(comment.id);
                                                                        setEditContent(comment.content);
                                                                        setEditError(null);
                                                                        setOpenCommentMenuId(null);
                                                                    }}
                                                                    className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-neutral-100 rounded-t-xl dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                                                                >
                                                                    Edit comment
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setOpenCommentMenuId(null);
                                                                        handleDeleteComment(comment.id);
                                                                    }}
                                                                    className="w-full px-4 py-2 text-left text-sm text-foreground rounded-b-xl hover:bg-brand-red/10 hover:text-brand-red cursor-pointer transition-colors"
                                                                >
                                                                    Delete comment
                                                                </button>
                                                            </>
                                                        ) : user?.roleName === "Admin" ? (
                                                            <>
                                                                {user?.roleName === "Admin" && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setOpenCommentMenuId(null);
                                                                            handleDeleteComment(comment.id);
                                                                        }}
                                                                        className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-brand-red/10 hover:text-brand-red rounded-t-xl cursor-pointer transition-colors"
                                                                    >
                                                                        Delete comment
                                                                    </button>
                                                                )}

                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setOpenCommentMenuId(null);
                                                                        setReportingCommentId(comment.id);
                                                                        setReportReason("");
                                                                        setReportDetails("");
                                                                        setReportError("");
                                                                    }}
                                                                    className={`w-full px-4 py-2 text-left text-sm text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors ${user?.roleName === "Admin" ? "rounded-b-xl" : "rounded-xl"}`}
                                                                >
                                                                    Report comment
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setOpenCommentMenuId(null);
                                                                    setReportingCommentId(comment.id);
                                                                    setReportReason("");
                                                                    setReportDetails("");
                                                                    setReportError("");
                                                                }}
                                                                className="w-full px-4 py-2 text-left text-sm text-brand-red hover:bg-brand-red/10 rounded-xl cursor-pointer transition-colors"
                                                            >
                                                                Report comment
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {editingCommentId === comment.id ? (
                                            <div className="mt-3">
                                                <textarea
                                                    ref={editTextareaRef}
                                                    value={editContent}
                                                    onChange={(e) => setEditContent(e.target.value)}
                                                    maxLength={500}
                                                    rows={1}
                                                    className="w-full min-h-[60px] max-h-[200px] resize-none overflow-hidden rounded-xl border border-border bg-background p-3 text-sm text-foreground outline-none focus:border-brand-red"
                                                />

                                                {editError && (
                                                    <p className="text-sm text-red-500 mt-2">
                                                        {editError}
                                                    </p>
                                                )}

                                                <div className="flex items-center justify-between gap-2 mt-3">
                                                    {/* Comment like button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleCommentLike(comment.id, post.id)}
                                                        aria-label={comment.isLiked ? "Unlike comment" : "Like comment"}
                                                        className={`flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${comment.isLiked
                                                            ? "text-brand-red"
                                                            : "text-muted hover:text-brand-red"
                                                            }`}
                                                    >
                                                        <Heart
                                                            size={17}
                                                            fill={comment.isLiked ? "currentColor" : "none"}
                                                        />

                                                        <span>{comment.likesCount}</span>
                                                    </button>

                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setEditingCommentId(null);
                                                                setEditContent("");
                                                                setEditError(null);
                                                            }}
                                                            className="rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                                                        >
                                                            Cancel
                                                        </button>

                                                        <button
                                                            type="button"
                                                            disabled={!editContent.trim()}
                                                            onClick={() => handleEditComment(comment.id)}
                                                            className="rounded-full bg-brand-red px-4 py-2 text-sm font-medium text-white hover:bg-brand-deep-red disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                                        >
                                                            Save
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <p className="text-foreground text-sm mt-2 whitespace-pre-wrap break-words">
                                                    {comment.content}
                                                </p>

                                                {/* Comment like button */}
                                                <div className="flex items-center gap-2 mt-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleCommentLike(comment.id, post.id)}
                                                        aria-label={comment.isLiked ? "Unlike comment" : "Like comment"}
                                                        className={`flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${comment.isLiked
                                                            ? "text-brand-red"
                                                            : "text-muted hover:text-brand-red"
                                                            }`}
                                                    >
                                                        <Heart
                                                            size={17}
                                                            fill={comment.isLiked ? "currentColor" : "none"}
                                                        />

                                                        <span>{comment.likesCount}</span>
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </article>
                        </Card>

                    ))}
                </div>
            )}
            {editingPost && (
                <EditPostModal
                    post={editingPost}
                    onClose={() => setEditingPost(null)}
                    onSubmit={handleSaveEdit}
                />
            )}

            {reportingCommentId !== null && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => {
                        if (!isSubmittingReport) {
                            setReportingCommentId(null);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="report-comment-title"
                        className="w-full max-w-md rounded-2xl border border-border bg-surface shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-border p-4">
                            <h2 id="report-comment-title" className="text-lg font-bold text-foreground">
                                Report comment
                            </h2>

                            <button
                                type="button"
                                aria-label="Close report dialog"
                                disabled={isSubmittingReport}
                                onClick={() => setReportingCommentId(null)}
                                className="rounded-full p-2 text-muted hover:bg-background hover:text-foreground cursor-pointer disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4 p-4">
                            <p className="text-sm text-muted">
                                Why are you reporting this comment?
                            </p>

                            <div className="space-y-2">
                                {[
                                    "Spam",
                                    "Harassment or bullying",
                                    "Inappropriate content",
                                    "False or misleading information",
                                    "Other",
                                ].map((reason) => (
                                    <label
                                        key={reason}
                                        className="flex items-center gap-3 text-sm text-foreground cursor-pointer"
                                    >
                                        <input
                                            type="radio"
                                            name="commentReportReason"
                                            value={reason}
                                            checked={reportReason === reason}
                                            onChange={() => {
                                                setReportReason(reason);
                                                setReportError("");
                                            }}
                                            className="accent-brand-red"
                                        />
                                        {reason}
                                    </label>
                                ))}
                            </div>

                            {reportReason === "Other" && (
                                <textarea
                                    value={reportDetails}
                                    onChange={(e) => {
                                        setReportDetails(e.target.value);
                                        setReportError("");
                                    }}
                                    maxLength={500}
                                    rows={3}
                                    placeholder="Please provide more details..."
                                    className="w-full resize-none rounded-xl border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted outline-none focus:border-brand-red"
                                />
                            )}

                            {reportError && (
                                <p className="text-sm text-red-500">{reportError}</p>
                            )}

                            <div className="flex justify-end gap-2 border-t border-border pt-3">
                                <button
                                    type="button"
                                    disabled={isSubmittingReport}
                                    onClick={() => setReportingCommentId(null)}
                                    className="rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <Button
                                    size="md"
                                    disabled={
                                        isSubmittingReport ||
                                        !reportReason ||
                                        (reportReason === "Other" && !reportDetails.trim())
                                    }
                                    onClick={handleReportComment}
                                >
                                    {isSubmittingReport ? "Submitting..." : "Submit report"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
