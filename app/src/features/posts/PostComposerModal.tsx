import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";

type PostComposerModalProps = {
    onClose: () => void;
    onSubmit: (content: string, image: File | null) => Promise<void>;
};

export default function PostComposerModal({ onClose, onSubmit }: PostComposerModalProps) {
    const [content, setContent] = useState("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const imageInputRef = useRef<HTMLInputElement>(null);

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

    const handleSubmit = async () => {
        if ((!content.trim() && !selectedImage) || isSubmitting) return;

        try {
            setError("");
            setIsSubmitting(true);

            await onSubmit(content.trim(), selectedImage);

            setContent("");
            setSelectedImage(null);

            if (imageInputRef.current) {
                imageInputRef.current.value = "";
            }

            onClose();
        } catch (error) {
            console.error("Failed to create post:", error);
            setError("Unable to publish your post. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const { user } = useAuth();

    const currentUserName = user
        ? `${user.firstName} ${user.lastName}`
        : "HCDC Student";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="post-modal-title"
                className="w-full max-w-xl bg-surface border border-border rounded-2xl shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h2 id="post-modal-title" className="font-bold text-lg">
                        Create a post
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close composer"
                        className="p-2 rounded-full text-muted hover:bg-background hover:text-foreground cursor-pointer"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4">
                    <div className="flex items-start gap-3">
                        <Avatar
                            src={user?.profilePicture}
                            name={currentUserName}
                            size="lg"
                        />

                        <textarea
                            autoFocus
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="What's happening on campus?"
                            rows={5}
                            className="flex-1 min-w-0 resize-none bg-background text-foreground placeholder:text-muted outline-none py-2"
                        />
                    </div>

                    {imagePreview && (
                        <div className="relative mt-3">
                            <img
                                src={imagePreview}
                                alt="Selected post"
                                className="max-h-[350px] w-auto max-w-full rounded-xl object-contain border border-border"
                            />

                            <button
                                type="button"
                                onClick={handleRemoveImage}
                                aria-label="Remove selected image"
                                className="absolute top-2 right-2 rounded-full bg-black/70 text-white p-2 hover:bg-black transition-colors"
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
                                aria-label="Add a photo"
                                onClick={() => imageInputRef.current?.click()}
                                className="text-muted hover:text-brand-red cursor-pointer transition-colors"
                            >
                                <ImagePlus size={24} />
                            </button>
                        </div>

                        <Button
                            size="md"
                            className="w-24"
                            disabled={(!content.trim() && !selectedImage) || isSubmitting}
                            onClick={handleSubmit}
                        >
                            {isSubmitting ? "Posting..." : "Post"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
