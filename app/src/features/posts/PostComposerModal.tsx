import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";

type PostComposerModalProps = {
    onClose: () => void;
    onSubmit: (content: string) => void;
};

export default function PostComposerModal({ onClose, onSubmit }: PostComposerModalProps) {
    const [content, setContent] = useState("");

    const handleSubmit = () => {
        if (!content.trim()) return;
        onSubmit(content.trim());
        setContent("");
        onClose();
    };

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
                        <Avatar name="HCDC Student" size="lg" />
                        <textarea
                            autoFocus
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="What's happening on campus?"
                            rows={5}
                            className="flex-1 min-w-0 resize-none bg-background text-foreground placeholder:text-muted outline-none py-2"
                        />
                    </div>

                    <div className="border-t border-border mt-4 pt-3 flex items-center justify-between">
                        <button
                            type="button"
                            aria-label="Add a photo"
                            className="text-muted hover:text-brand-red cursor-pointer transition-colors"
                        >
                            <ImagePlus size={24} />
                        </button>

                        <Button
                            size="md"
                            className="w-24"
                            disabled={!content.trim()}
                            onClick={handleSubmit}
                        >
                            Post
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
