
import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PostFeed from "../features/posts/PostFeed";
import type { PostData } from "../features/posts/Post";

const mockPosts: PostData[] = [
    {
        id: 1,
        authorName: "Juan Dela Cruz",
        username: "juandelacruz",
        content: "Excited for the upcoming campus events! See you all there!",
        createdAt: "2h",
        likesCount: 12,
        commentsCount: 4,
        isLiked: false,
    },
    {
        id: 2,
        authorName: "Maria Santos",
        username: "mariasantos",
        content: "Just finished our group project. Finally some time to relax!",
        createdAt: "5h",
        likesCount: 24,
        commentsCount: 8,
        isLiked: true,
    },
    {
        id: 3,
        authorName: "Pedro Garcia",
        username: "pedrogarcia",
        content: "Anyone else excited about the activities happening this week?",
        createdAt: "1d",
        likesCount: 7,
        commentsCount: 2,
        isLiked: false,
    },
    {
        id: 4,
        authorName: "Pedro Garcia",
        username: "pedrogarcia",
        content: "Anyone else excited about the activities happening this week?",
        createdAt: "1d",
        likesCount: 7,
        commentsCount: 2,
        isLiked: false,
    },
    {
        id: 5,
        authorName: "Pedro Garcia",
        username: "pedrogarcia",
        content: "Anyone else excited about the activities happening this week?",
        createdAt: "1d",
        likesCount: 7,
        commentsCount: 2,
        isLiked: false,
    },
];

export default function HomePage() {
    const [content, setContent] = useState("");
    const [posts, setPosts] = useState(mockPosts);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handlePost = () => {
        if (!content.trim()) return;

        const newPost: PostData = {
            id: Date.now(),
            authorName: "HCDC Student",
            username: "student",
            content: content.trim(),
            createdAt: "now",
            likesCount: 0,
            commentsCount: 0,
            isLiked: false,
        };

        setPosts((currentPosts) => [newPost, ...currentPosts]);
        setContent("");
        if (textareaRef.current) {
            textareaRef.current.style.height = "80px";
        }
    };

    const handleLike = (postId: number) => {
        setPosts((currentPosts) =>
            currentPosts.map((post) =>
                post.id === postId
                    ? {
                        ...post,
                        isLiked: !post.isLiked,
                        likesCount: post.likesCount + (post.isLiked ? -1 : 1),
                    }
                    : post
            )
        );
    };

    const handleComment = (postId: number) => {
        console.log("Open comments for post:", postId);
    };

    const handleMore = (postId: number) => {
        console.log("Open post options:", postId);
    };

    return (
        <div className="space-y-0">
            {/* Create post */}
            <Card className="p-4">
                <div className="flex items-start gap-3">
                    <Avatar name="HCDC Student" size="lg" />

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
                onLike={handleLike}
                onComment={handleComment}
                onMore={handleMore}
            />
        </div>
    );
}
