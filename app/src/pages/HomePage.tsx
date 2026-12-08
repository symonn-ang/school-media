import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PostFeed from "../features/posts/PostFeed";
import { usePosts } from "../context/PostsContext";
import { useAuth } from "../context/AuthContext";
import EditPostModal from "../features/posts/EditPostModal";
import type { PostData } from "../features/posts/Post";

export default function HomePage() {
    const [content, setContent] = useState("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [error, setError] = useState("");

    const { posts, addPost, editPost, toggleLike, removePost, reportPost } = usePosts();
    const [editingPost, setEditingPost] = useState<PostData | null>(null);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const [imagePreview, setImagePreview] = useState<string | null>(null);

    useEffect(() => {
        if (!selectedImage) {
            setImagePreview(null);
            return;
        }

        const previewUrl = URL.createObjectURL(selectedImage);
        setImagePreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [selectedImage]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG, WebP, or GIF image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image must not exceed 5 MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setSelectedImage(file);
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);

        if (imageInputRef.current) {
            imageInputRef.current.value = "";
        }
    };

    const handlePost = async () => {
        if (!content.trim() && !selectedImage) return;

        try {
            setError("");

            await addPost(content.trim(), selectedImage);

            setContent("");
            setSelectedImage(null);

            if (imageInputRef.current) {
                imageInputRef.current.value = "";
            }

            if (textareaRef.current) {
                textareaRef.current.style.height = "80px";
            }
        } catch (error) {
            console.error("Failed to create post:", error);
            setError("Unable to create your post. Please try again.");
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

    const handleDelete = (postId: number) => {
        removePost(postId);
    };

    const handleReport = async (postId: number, reason: string) => {
        try {
            await reportPost(postId, reason);
            alert("Post reported successfully.");
        } catch (error) {
            console.error("Failed to report post:", error);
            alert("Unable to report this post. Please try again.");
        }
    };

    const navigate = useNavigate();
    const { user } = useAuth();

    const currentUserName = user
        ? `${user.firstName} ${user.lastName}`
        : "HCDC Student";

    const handleSaveEdit = async (
        content: string,
        image: File | null,
        removeImage: boolean
    ) => {
        if (!editingPost) return;

        await editPost(editingPost.id, content, image, removeImage);
        setEditingPost(null);
    };

    return (
        <div className="space-y-0">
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

                {imagePreview && (
                    <div className="relative mt-3 ml-0 sm:ml-12">
                        <img
                            src={imagePreview}
                            alt="Selected post"
                            className="max-h-[350px] w-auto max-w-full rounded-xl object-contain border border-border"
                        />

                        <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="absolute top-2 right-2 rounded-full bg-black/70 text-white p-2 hover:bg-black transition-colors"
                            aria-label="Remove selected image"
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}

                {error && (
                    <p className="text-sm text-red-500 mt-3">{error}</p>
                )}

                <div className="border-t border-border mt-4 pt-3 flex items-center justify-between">
                    <div>
                        <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handleImageChange}
                            className="hidden"
                        />

                        <button
                            type="button"
                            onClick={() => imageInputRef.current?.click()}
                            className="flex items-center gap-2 text-muted hover:text-brand-red cursor-pointer transition-colors"
                            aria-label="Add image"
                        >
                            <ImagePlus size={24} />
                        </button>
                    </div>

                    <Button
                        size="md"
                        className="w-24"
                        disabled={!content.trim() && !selectedImage}
                        onClick={handlePost}
                    >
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
                onEdit={(post) => setEditingPost(post)}
            />
            {editingPost && (
                <EditPostModal
                    post={editingPost}
                    onClose={() => setEditingPost(null)}
                    onSubmit={handleSaveEdit}
                />
            )}
        </div>
    );
}
