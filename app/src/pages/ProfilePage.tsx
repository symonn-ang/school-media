import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { Camera, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostsContext";

import userService, { type AcademicProgram } from "../services/userService";

import HcdcBuil from "../assets/hcdc_building.avif";

import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Card from "../components/ui/Card";
import Post from "../features/posts/Post";
import EditPostModal from "../features/posts/EditPostModal";
import type { PostData } from "../features/posts/Post";

export default function ProfilePage() {
    const { user, updateUser } = useAuth();

    const {
        posts,
        postsLoading,
        toggleLike,
        removePost,
        reportPost,
        editPost,
    } = usePosts();

    const navigate = useNavigate();

    const [isEditing, setIsEditing] = useState(false);
    const [editingPost, setEditingPost] = useState<PostData | null>(null);

    const [programs, setPrograms] = useState<AcademicProgram[]>([]);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [bio, setBio] = useState("");
    const [preferredProgramID, setPreferredProgramID] = useState("");

    const [selectedProfilePicture, setSelectedProfilePicture] =
        useState<File | null>(null);

    const [previewProfilePicture, setPreviewProfilePicture] =
        useState<string | null>(null);

    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Clean up temporary profile picture previews.
    useEffect(() => {
        return () => {
            if (previewProfilePicture) {
                URL.revokeObjectURL(previewProfilePicture);
            }
        };
    }, [previewProfilePicture]);

    // Load academic programs.
    useEffect(() => {
        const loadPrograms = async () => {
            try {
                const data = await userService.getAcademicPrograms();
                setPrograms(data);
            } catch (error) {
                console.error("Failed to load academic programs:", error);
            }
        };

        loadPrograms();
    }, []);

    if (!user) return null;

    const currentUserName = `${user.firstName} ${user.lastName}`;

    const selectedProgram = programs.find(
        (program) => program.programID === user.preferredProgramID
    );

    const myPosts = posts.filter(
        (post) => post.userId === user.userID
    );

    // Open profile editor with the current saved values.
    const handleOpenEditor = () => {
        setFirstName(user.firstName);
        setLastName(user.lastName);
        setBio(user.bio ?? "");
        setPreferredProgramID(
            user.preferredProgramID?.toString() ?? ""
        );

        setSelectedProfilePicture(null);
        setPreviewProfilePicture(null);

        setError("");
        setSuccess("");
        setIsEditing(true);
    };

    // Close editor and discard unsaved changes.
    const handleCloseEditor = () => {
        setSelectedProfilePicture(null);
        setPreviewProfilePicture(null);
        setError("");
        setIsEditing(false);
    };

    // Save profile information and selected picture.
    const handleSaveProfile = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");
        setSuccess("");
        setIsSaving(true);

        try {
            let profilePicture = user.profilePicture;

            // Upload the selected picture only when saving.
            if (selectedProfilePicture) {
                profilePicture =
                    await userService.uploadProfilePicture(
                        selectedProfilePicture
                    );
            }

            const updatedProfile = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                bio: bio.trim() || null,
                profilePicture,
                preferredProgramID: preferredProgramID
                    ? Number(preferredProgramID)
                    : null,
            };

            await userService.updateMe(updatedProfile);

            updateUser({
                firstName: updatedProfile.firstName,
                lastName: updatedProfile.lastName,
                bio: updatedProfile.bio,
                profilePicture: updatedProfile.profilePicture,
                preferredProgramID: updatedProfile.preferredProgramID,
            });

            setSelectedProfilePicture(null);
            setPreviewProfilePicture(null);

            setSuccess("Your profile has been updated.");
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to update profile:", error);
            setError("Failed to update your profile. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    // Select a profile picture and generate a temporary preview.
    const handleProfilePictureUpload = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG, WebP, or GIF image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("The profile picture must be 5MB or smaller.");
            event.target.value = "";
            return;
        }

        setError("");
        setSelectedProfilePicture(file);
        setPreviewProfilePicture(URL.createObjectURL(file));

        event.target.value = "";
    };

    // Post interactions.
    const handleLike = (postId: number) => {
        toggleLike(postId);
    };

    const handleOpenPost = (postId: number) => {
        navigate(`/posts/${postId}`);
    };

    const handleComment = (postId: number) => {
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
            alert("Failed to report post.");
        }
    };

    const handleSavePostEdit = async (
        content: string,
        image: File | null,
        removeImage: boolean
    ) => {
        if (!editingPost) return;

        await editPost(
            editingPost.id,
            content,
            image,
            removeImage
        );

        setEditingPost(null);
    };

    return (
        <div className="space-y-6">

            {/* Profile section */}
            <div
                className="relative overflow-hidden border border-border p-6"
                style={{
                    backgroundImage: `url(${HcdcBuil})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            >
                <div className="absolute inset-0 bg-black/60" />

                <div className="relative z-10">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                        <Avatar
                            src={user.profilePicture}
                            name={currentUserName}
                            size="xl"
                        />

                        <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                <div>
                                    <h1 className="text-2xl font-bold text-white">
                                        {currentUserName}
                                    </h1>

                                    <p className="text-sm text-white/80 mt-1">
                                        {user.email}
                                    </p>
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-white text-white hover:bg-white/10"
                                    onClick={handleOpenEditor}
                                >
                                    <Pencil size={16} />
                                    Edit profile
                                </Button>
                            </div>

                            <p className="text-white mt-4 whitespace-pre-wrap">
                                {user.bio || "No bio added yet."}
                            </p>

                            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-white/80">
                                <span>{user.roleName}</span>

                                {selectedProgram && (
                                    <span>{selectedProgram.programName}</span>
                                )}

                                <span>{user.accountStatus}</span>
                            </div>
                        </div>
                    </div>

                    {success && (
                        <p className="text-sm text-green-300 mt-4">
                            {success}
                        </p>
                    )}

                    {error && (
                        <p className="text-sm text-red-300 mt-4">
                            {error}
                        </p>
                    )}
                </div>
            </div>

            {/* User's posts */}
            <section className="space-y-4">
                <h2 className="inline-block border border-border px-4 py-2 text-xl font-bold text-foreground">
                    Your Posts
                </h2>

                {postsLoading ? (
                    <p className="text-muted text-sm">
                        Loading your posts...
                    </p>
                ) : myPosts.length === 0 ? (
                    <div className="bg-surface border border-border rounded-2xl p-8 text-center">
                        <p className="font-medium text-foreground">
                            You haven't posted anything yet.
                        </p>

                        <p className="text-sm text-muted mt-1">
                            Your posts will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-0">
                        {myPosts.map((post) => (
                            <Card key={post.id}>
                                <Post
                                    post={{
                                        ...post,
                                        authorName: currentUserName,
                                        email: user.email,
                                        avatarUrl: user.profilePicture,
                                    }}
                                    onOpen={handleOpenPost}
                                    onLike={handleLike}
                                    onComment={handleComment}
                                    onDelete={handleDelete}
                                    onReport={handleReport}
                                    onEdit={setEditingPost}
                                />
                            </Card>
                        ))}
                    </div>
                )}
            </section>

            {/* Edit profile modal */}
            <Modal
                isOpen={isEditing}
                onClose={handleCloseEditor}
                title="Edit profile"
                maxWidth="max-w-xl"
            >
                <form onSubmit={handleSaveProfile} className="space-y-5">

                    {/* Profile picture */}
                    <div className="flex items-center gap-4">
                        <Avatar
                            src={previewProfilePicture ?? user.profilePicture}
                            name={currentUserName}
                            size="xl"
                        />

                        <div>
                            <label className="inline-flex items-center gap-2 text-sm font-medium text-brand-red cursor-pointer hover:underline">
                                <Camera size={16} />

                                {selectedProfilePicture
                                    ? "Change selected picture"
                                    : "Change profile picture"}

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    className="hidden"
                                    onChange={handleProfilePictureUpload}
                                    disabled={isSaving}
                                />
                            </label>

                            <p className="text-xs text-muted mt-1">
                                JPG, PNG, WebP, or GIF. Maximum 5MB.
                            </p>

                            {selectedProfilePicture && (
                                <p className="text-xs text-green-600 mt-1">
                                    New picture selected. Save to apply.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* First and last name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-1">
                                First name
                            </label>

                            <input
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                maxLength={100}
                                required
                                disabled={isSaving}
                                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus:border-brand-red"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Last name
                            </label>

                            <input
                                type="text"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                maxLength={100}
                                required
                                disabled={isSaving}
                                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus:border-brand-red"
                            />
                        </div>
                    </div>

                    {/* Bio */}
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">
                            Bio
                        </label>

                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            maxLength={500}
                            rows={4}
                            placeholder="Tell people a little about yourself..."
                            disabled={isSaving}
                            className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus:border-brand-red"
                        />

                        <p className="text-xs text-muted text-right mt-1">
                            {bio.length}/500
                        </p>
                    </div>

                    {/* Academic program */}
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">
                            Preferred academic program
                        </label>

                        <select
                            value={preferredProgramID}
                            onChange={(e) =>
                                setPreferredProgramID(e.target.value)
                            }
                            disabled={isSaving}
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus:border-brand-red"
                        >
                            <option value="">No program selected</option>

                            {programs.map((program) => (
                                <option
                                    key={program.programID}
                                    value={program.programID}
                                >
                                    {program.programName}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">
                            Email
                        </label>

                        <input
                            type="email"
                            value={user.email}
                            disabled
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-muted opacity-70 cursor-not-allowed"
                        />

                        <p className="text-xs text-muted mt-1">
                            Your HCDC email address cannot be changed.
                        </p>
                    </div>

                    {/* Error message */}
                    {error && (
                        <p className="text-sm text-red-500">
                            {error}
                        </p>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">
                        <Button
                            variant="outline"
                            onClick={handleCloseEditor}
                            disabled={isSaving}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={isSaving}
                        >
                            {isSaving ? "Saving..." : "Save changes"}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit post modal */}
            {editingPost && (
                <EditPostModal
                    post={editingPost}
                    onClose={() => setEditingPost(null)}
                    onSubmit={handleSavePostEdit}
                />
            )}
        </div>
    );
}
