import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heart, MoreHorizontal } from "lucide-react";

import { usePosts } from "../context/PostsContext";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Post from "../features/posts/Post";

export default function PostPage() {
    const { postId } = useParams();
    const navigate = useNavigate();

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

    const handleDelete = (id: number) => {
        removePost(id);
        navigate("/");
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
            alert("Unable to delete your reply. Please try again.");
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
                    onEdit={() => { }}
                    showCommentButton={false}
                    isClickable={false}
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
                            <article className="p-4">
                                <div className="flex items-start gap-3">
                                    <Avatar
                                        name={comment.authorName}
                                        src={comment.avatarUrl}
                                        size="lg"
                                    />

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-x-2 min-w-0">
                                                <span className="font-bold text-foreground truncate">
                                                    {comment.authorName}
                                                </span>

                                                <span className="text-sm text-muted whitespace-nowrap">
                                                    {comment.email}
                                                </span>

                                                <span className="text-sm text-muted whitespace-nowrap">
                                                    · {comment.createdAt}
                                                </span>
                                            </div>

                                            {comment.isOwn && (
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
                                                        </div>
                                                    )}
                                                </div>
                                            )}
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
        </div>
    );
}
