import Post, { type PostData } from "./Post";
import Card from "../../components/ui/Card";

type PostFeedProps = {
    posts: PostData[];
    onLike: (postId: number) => void;
    onComment: (postId: number) => void;
    onMore: (postId: number) => void;
};

export default function PostFeed({ posts, onLike, onComment, onMore }: PostFeedProps) {
    if (posts.length === 0) {
        return (
            <Card className="p-8 text-center">
                <h3 className="font-bold text-lg text-foreground">No posts yet</h3>
                <p className="text-muted text-sm mt-2">
                    Be the first to share something with your campus community!
                </p>
            </Card>
        );
    }

    return (
        <div className="space-y-0">
            {posts.map((post) => (
                <Card key={post.id}>
                    <Post
                        post={post}
                        onLike={onLike}
                        onComment={onComment}
                        onMore={onMore}
                    />
                </Card>
            ))}
        </div>
    );
}
