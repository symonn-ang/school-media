import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ImagePlus, Trash2 } from "lucide-react";

import { usePosts } from "../context/PostsContext";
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
        addComment,
        removeComment,
        toggleLike,
        removePost,
    } = usePosts();

    const [replyContent, setReplyContent] = useState("");

    const post = posts.find((item) => item.id === Number(postId));
    const postComments = [...(comments[Number(postId)] ?? [])]
        .sort((a, b) => b.id - a.id);

    const replyTextareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const textarea = replyTextareaRef.current;
        if (!textarea) return;

        textarea.style.height = "80px";

        const newHeight = Math.min(textarea.scrollHeight, 250);
        textarea.style.height = `${newHeight}px`;
        textarea.style.overflowY = textarea.scrollHeight > 250 ? "auto" : "hidden";
    }, [replyContent]);

    const handleReply = () => {
        if (!replyContent.trim() || !post) return;

        addComment(post.id, replyContent.trim());
        setReplyContent("");
    };

    const handleDelete = (id: number) => {
        removePost(id);
        navigate("/");
    };

    const handleReport = (id: number, reason: string) => {
        console.log("Reported post:", id, "Reason:", reason);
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
                    showCommentButton={false}
                    isClickable={false}
                />
            </Card>

            {/* Reply composer */}
            <Card className="p-4">
                <div className="flex items-start gap-3">
                    <Avatar name="HCDC Student" size="lg" />

                    <textarea
                        ref={replyTextareaRef}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Post your reply..."
                        maxLength={1000}
                        rows={1}
                        className="flex-1 min-w-0 min-h-[80px] max-h-[250px] resize-none overflow-hidden bg-background text-foreground placeholder:text-muted outline-none py-2"
                    />
                </div>

                <div className="border-t border-border mt-4 pt-3 flex items-center justify-between">
                    <button
                        type="button"
                        className="flex items-center gap-2 text-muted hover:text-brand-red cursor-pointer transition-colors"
                    >
                        <ImagePlus size={24} />
                    </button>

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
            {postComments.length === 0 ? (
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
                                    <Avatar name={comment.authorName} size="lg" />

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-x-2 min-w-0">
                                                <span className="font-bold text-foreground truncate">
                                                    {comment.authorName}
                                                </span>

                                                <span className="text-sm text-muted whitespace-nowrap">
                                                    @{comment.username}
                                                </span>

                                                <span className="text-sm text-muted whitespace-nowrap">
                                                    · {comment.createdAt}
                                                </span>
                                            </div>

                                            {comment.isOwn && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (window.confirm("Delete this reply?")) {
                                                            removeComment(comment.id, post.id);
                                                        }
                                                    }}
                                                    aria-label="Delete reply"
                                                    className="p-2 rounded-full text-muted hover:bg-neutral-100 hover:text-red-600 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            )}
                                        </div>

                                        <p className="text-foreground text-sm mt-2 whitespace-pre-wrap break-words">
                                            {comment.content}
                                        </p>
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
