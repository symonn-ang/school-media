import { Heart, MessageCircle, MoreHorizontal } from "lucide-react";
import Avatar from "../../components/ui/Avatar";

export type PostData = {
    id: number;
    authorName: string;
    username: string;
    avatarUrl?: string | null;
    content: string;
    createdAt: string;
    imageUrl?: string | null;
    likesCount: number;
    commentsCount: number;
    isLiked: boolean;
};

type PostProps = {
    post: PostData;
    onLike: (postId: number) => void;
    onComment: (postId: number) => void;
    onMore: (postId: number) => void;
};

export default function Post({ post, onLike, onComment, onMore }: PostProps) {
    return (
        <article className="p-4">
            {/* Author information */}
            <div className="flex items-start gap-3">
                <Avatar
                    name={post.authorName}
                    src={post.avatarUrl}
                    size="lg"
                />

                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <div className="flex items-center gap-x-2 min-w-0">
                                <span className="font-bold text-foreground truncate">
                                    {post.authorName}
                                </span>

                                <span className="text-sm text-muted whitespace-nowrap">
                                    @{post.username}
                                </span>

                                <span className="text-sm text-muted whitespace-nowrap">
                                    · {post.createdAt}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            aria-label="More post options"
                            onClick={() => onMore(post.id)}
                            className="text-muted hover:text-foreground hover:bg-background rounded-full p-2 cursor-pointer transition-colors"
                        >
                            <MoreHorizontal size={20} />
                        </button>
                    </div>

                    {/* Post content */}
                    <p className="text-foreground text-sm mt-2 whitespace-pre-wrap break-words">
                        {post.content}
                    </p>

                    {/* Optional post image */}
                    {post.imageUrl && (
                        <img
                            src={post.imageUrl}
                            alt="Post attachment"
                            className="mt-3 w-full max-h-[450px] object-cover rounded-xl border border-border"
                        />
                    )}

                    {/* Post actions */}
                    <div className="flex items-center gap-10 mt-4">
                        <button
                            type="button"
                            onClick={() => onLike(post.id)}
                            aria-label={post.isLiked ? "Unlike post" : "Like post"}
                            aria-pressed={post.isLiked}
                            className={`flex items-center gap-2 text-sm cursor-pointer transition-colors ${post.isLiked
                                ? "text-brand-red"
                                : "text-muted hover:text-brand-red"
                                }`}
                        >
                            <Heart size={19} fill={post.isLiked ? "currentColor" : "none"} />
                            <span>{post.likesCount}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => onComment(post.id)}
                            aria-label="View comments"
                            className="flex items-center gap-2 text-sm text-muted hover:text-brand-blue cursor-pointer transition-colors"
                        >
                            <MessageCircle size={19} />
                            <span>{post.commentsCount}</span>
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}
