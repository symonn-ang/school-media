import { useNavigate } from "react-router-dom";
import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PostFeed from "../features/posts/PostFeed";
// import type { PostData } from "../features/posts/Post";
import { usePosts } from "../context/PostsContext";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
    const [content, setContent] = useState("");
    const { posts, addPost, toggleLike, removePost } = usePosts();
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handlePost = () => {
        if (!content.trim()) return;

        addPost(content.trim());
        setContent("");

        if (textareaRef.current) {
            textareaRef.current.style.height = "80px";
        }
    };

    const handleLike = (postId: number) => {
        toggleLike(postId);
    };

    const handleComment = (postId: number) => {
        navigate(`/posts/${postId}`);
    };

    const handleOpenPost = (postId: number) => {
        navigate(`/posts/${postId}`);
    };

    const handleMore = (postId: number) => {
        console.log("Open post options:", postId);
    };

    const handleDelete = (postId: number) => {
        removePost(postId);
    };

    const handleReport = (postId: number, reason: string) => {
        console.log("Reported post:", postId, "Reason:", reason);
    };

    const navigate = useNavigate();

    const { user } = useAuth();

    const currentUserName = user
        ? `${user.firstName} ${user.lastName}`
        : "HCDC Student";

    return (
        <div className="space-y-0">
            {/* Create post */}
            <Card className="p-4">
                <div className="flex items-start gap-3">
                    <Avatar
                        src={user?.profilePicture}
                        name={currentUserName}
                        size="lg"
                    />

                    <textarea
                        ref={textareaRef}
                        value={content}
                        onChange={(e) => {
                            const textarea = e.currentTarget;
                            setContent(textarea.value);

                            textarea.style.height = "80px";
                            textarea.style.height = `${Math.min(textarea.scrollHeight, 250)}px`;
                        }}
                        placeholder="What's happening on campus?"
                        rows={1}
                        className="flex-1 min-w-0 min-h-[80px] max-h-[250px] resize-none overflow-y-auto bg-background text-foreground placeholder:text-muted outline-none py-2"
                    />
                </div>

                <div className="border-t border-border mt-4 pt-3 flex items-center justify-between">
                    <button type="button" className="flex items-center gap-2 text-muted hover:text-brand-red cursor-pointer transition-colors">
                        <ImagePlus size={24} />
                    </button>

                    <Button size="md" className="w-24" disabled={!content.trim()} onClick={handlePost}>
                        Post
                    </Button>
                </div>
            </Card>

            <PostFeed
                posts={posts}
                onOpen={handleOpenPost}
                onLike={handleLike}
                onComment={handleComment}
                onDelete={handleDelete}
                onReport={handleReport}
            />
        </div>
    );
}
