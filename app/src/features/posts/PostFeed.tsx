import Post, { type PostData } from "./Post";
import Card from "../../components/ui/Card";

type PostFeedProps = {
    posts: PostData[];
    onOpen: (postId: number) => void;
    onLike: (postId: number) => void;
    onComment: (postId: number) => void;
    onDelete: (postId: number) => void;
    onReport: (postId: number, reason: string) => void;
    onEdit: (post: PostData) => void;
    isAdmin?: boolean;
    onAdminDelete?: (postId: number) => void;
};

export default function PostFeed({
    posts,
    onOpen,
    onLike,
    onComment,
    onDelete,
    onReport,
    onEdit,
    isAdmin = false,
}: PostFeedProps) {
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
                        onOpen={onOpen}
                        onLike={onLike}
                        onComment={onComment}
                        onDelete={onDelete}
                        onReport={onReport}
                        onEdit={onEdit}
                        isAdmin={isAdmin}
                    />
                </Card>
            ))}
        </div>
    );
}
