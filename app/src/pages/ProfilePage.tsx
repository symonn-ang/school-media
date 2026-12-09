import {
    useEffect,
    useState,
    type FormEvent,
    type ChangeEvent,
} from "react";
import { Camera, Pencil, Users, ChevronDown, LogOut } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostsContext";

import userService, {
    type AcademicProgram,
    type PublicUserProfile,
} from "../services/userService";

import followService, {
    type UserFollow,
} from "../services/followService";

import HcdcBuil from "../assets/hcdc_building.avif";

import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Card from "../components/ui/Card";

import Post from "../features/posts/Post";
import EditPostModal from "../features/posts/EditPostModal";
import type { PostData } from "../features/posts/Post";

type FollowListType = "followers" | "following";

export default function ProfilePage() {
    const { user, updateUser, logout } = useAuth();

    const {
        posts,
        commentedPosts,
        postsLoading,
        toggleLike,
        removePost,
        reportPost,
        editPost,
    } = usePosts();

    const navigate = useNavigate();
    const { userId } = useParams();

    const [postView, setPostView] = useState<"posts" | "liked" | "commented">("posts");
    const [isPostViewMenuOpen, setIsPostViewMenuOpen] = useState(false);

    const [profile, setProfile] = useState<PublicUserProfile | null>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
    const [pageError, setPageError] = useState("");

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

    const [isFollowActionLoading, setIsFollowActionLoading] =
        useState(false);

    const [isFollowListOpen, setIsFollowListOpen] = useState(false);
    const [followListType, setFollowListType] =
        useState<FollowListType>("followers");

    const [followList, setFollowList] = useState<UserFollow[]>([]);
    const [isLoadingFollowList, setIsLoadingFollowList] = useState(false);
    const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

    const isOwnProfile =
        !!profile && !!user && profile.userID === user.userID;

    // Load the selected profile.
    useEffect(() => {
        if (!user) return;

        let isActive = true;

        const loadProfile = async () => {
            setIsLoadingProfile(true);
            setPageError("");
            setProfile(null);

            const targetUserId = userId
                ? Number(userId)
                : user.userID;

            if (
                !Number.isInteger(targetUserId) ||
                targetUserId <= 0
            ) {
                setPageError("Invalid user profile.");
                setIsLoadingProfile(false);
                return;
            }

            try {
                const data = await userService.getProfile(targetUserId);

                if (isActive) {
                    setProfile(data);
                }
            } catch (error) {
                console.error("Failed to load profile:", error);

                if (isActive) {
                    setPageError(
                        "Unable to load this profile. The user may not exist or may not be available."
                    );
                }
            } finally {
                if (isActive) {
                    setIsLoadingProfile(false);
                }
            }
        };

        loadProfile();

        return () => {
            isActive = false;
        };
    }, [user, userId]);

    // Load academic programs for the profile editor.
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

    // Clean up temporary profile picture previews.
    useEffect(() => {
        return () => {
            if (previewProfilePicture) {
                URL.revokeObjectURL(previewProfilePicture);
            }
        };
    }, [previewProfilePicture]);

    if (!user) return null;

    if (isLoadingProfile) {
        return (
            <div className="py-10 text-center text-sm text-muted">
                Loading profile...
            </div>
        );
    }

    if (pageError || !profile) {
        return (
            <div className="bg-surface border border-border rounded-2xl p-8 text-center">
                <p className="font-medium text-foreground">
                    {pageError || "Profile not found."}
                </p>

                <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => navigate("/")}
                >
                    Go home
                </Button>
            </div>
        );
    }

    const currentUserName = `${profile.firstName} ${profile.lastName}`;

    const profilePosts = isOwnProfile
        ? postView === "posts"
            ? posts.filter((post) => post.userId === user.userID)
            : postView === "liked"
                ? posts.filter(
                    (post) =>
                        post.isLiked &&
                        post.userId !== user.userID
                )
                : commentedPosts
        : posts.filter(
            (post) => post.userId === profile.userID
        );

    // Open the profile editor with saved values.
    const handleOpenEditor = () => {
        if (!isOwnProfile) return;

        setFirstName(profile.firstName);
        setLastName(profile.lastName);
        setBio(profile.bio ?? "");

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

        if (!isOwnProfile) return;

        setError("");
        setSuccess("");
        setIsSaving(true);

        try {
            let profilePicture = profile.profilePicture;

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

            const selectedProgram = programs.find(
                (program) =>
                    program.programID ===
                    updatedProfile.preferredProgramID
            );

            setProfile((current) =>
                current
                    ? {
                        ...current,
                        firstName: updatedProfile.firstName,
                        lastName: updatedProfile.lastName,
                        bio: updatedProfile.bio,
                        profilePicture: updatedProfile.profilePicture,
                        preferredProgramName:
                            selectedProgram?.programName ?? null,
                    }
                    : current
            );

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

    // Follow or unfollow the displayed user.
    const handleFollowToggle = async () => {
        if (!profile || isOwnProfile || isFollowActionLoading) return;

        setIsFollowActionLoading(true);

        try {
            if (profile.isFollowing) {
                await followService.unfollowUser(profile.userID);

                setProfile((current) =>
                    current
                        ? {
                            ...current,
                            isFollowing: false,
                            followersCount: Math.max(
                                0,
                                current.followersCount - 1
                            ),
                        }
                        : current
                );
            } else {
                await followService.followUser(profile.userID);

                setProfile((current) =>
                    current
                        ? {
                            ...current,
                            isFollowing: true,
                            followersCount: current.followersCount + 1,
                        }
                        : current
                );
            }
        } catch (error) {
            console.error("Failed to update follow status:", error);
            alert("Unable to update follow status. Please try again.");
        } finally {
            setIsFollowActionLoading(false);
        }
    };

    // Load the selected follower/following list.
    const handleOpenFollowList = async (type: FollowListType) => {
        setFollowListType(type);
        setFollowList([]);
        setIsFollowListOpen(true);
        setIsLoadingFollowList(true);

        try {
            const data =
                type === "followers"
                    ? await followService.getFollowers(profile.userID)
                    : await followService.getFollowing(profile.userID);

            setFollowList(data);
        } catch (error) {
            console.error(`Failed to load ${type}:`, error);
            alert(`Unable to load ${type}. Please try again.`);
            setIsFollowListOpen(false);
        } finally {
            setIsLoadingFollowList(false);
        }
    };

    // Navigate to a selected user's profile.
    const handleOpenUserProfile = (userId: number) => {
        setIsFollowListOpen(false);

        if (userId === user.userID) {
            navigate("/profile");
        } else {
            navigate(`/profile/${userId}`);
        }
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

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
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
        <div className="space-y-6 bg-black/3">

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
                            src={profile.profilePicture}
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
                                        @{profile.email}
                                    </p>
                                </div>

                                {isOwnProfile ? (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="border-white text-white hover:bg-white/10"
                                        onClick={handleOpenEditor}
                                    >
                                        <Pencil size={16} />
                                        Edit profile
                                    </Button>
                                ) : (
                                    <Button
                                        variant={
                                            profile.isFollowing
                                                ? "outline"
                                                : "primary"
                                        }
                                        size="sm"
                                        className={
                                            profile.isFollowing
                                                ? "border-white text-white hover:bg-white/10"
                                                : ""
                                        }
                                        onClick={handleFollowToggle}
                                        disabled={isFollowActionLoading}
                                    >
                                        <Users size={16} />
                                        {isFollowActionLoading
                                            ? "Please wait..."
                                            : profile.isFollowing
                                                ? "Unfollow"
                                                : "Follow"}
                                    </Button>
                                )}
                            </div>

                            <p className="text-white mt-4 whitespace-pre-wrap">
                                {profile.bio || "No bio added yet."}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-sm text-white/80">
                                <span>{profile.roleName}</span>

                                {profile.preferredProgramName && (
                                    <span>
                                        {profile.preferredProgramName}
                                    </span>
                                )}

                                <span>{profile.accountStatus}</span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleOpenFollowList("followers")
                                    }
                                    className="hover:text-white hover:underline cursor-pointer"
                                >
                                    <strong className="text-white">
                                        {profile.followersCount}
                                    </strong>{" "}
                                    Followers
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleOpenFollowList("following")
                                    }
                                    className="hover:text-white hover:underline cursor-pointer"
                                >
                                    <strong className="text-white">
                                        {profile.followingCount}
                                    </strong>{" "}
                                    Following
                                </button>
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

            {/* Profile posts */}
            <section className="space-y-4">
                <div className="flex items-center justify-between px-4">
                    <div className="relative inline-block">
                        {isOwnProfile ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsPostViewMenuOpen((current) => !current)
                                    }
                                    aria-expanded={isPostViewMenuOpen}
                                    className="flex items-center gap-2 py-0 text-xl font-bold text-foreground cursor-pointer hover:text-brand-red transition-colors"
                                >
                                    {postView === "posts"
                                        ? "Your Posts"
                                        : postView === "liked"
                                            ? "Liked Posts"
                                            : "Commented Posts"}

                                    <ChevronDown
                                        size={20}
                                        className={`transition-transform ${isPostViewMenuOpen ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                {isPostViewMenuOpen && (
                                    <div className="absolute left-4 top-full z-20 mt-2 w-44 rounded-xl border border-border bg-surface shadow-lg py-0">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPostView("posts");
                                                setIsPostViewMenuOpen(false);
                                            }}
                                            className={`w-full px-4 py-2 text-left text-sm cursor-pointer transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 ${postView === "posts"
                                                ? "font-semibold text-brand-red"
                                                : "text-foreground"
                                                }`}
                                        >
                                            Your Posts
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPostView("liked");
                                                setIsPostViewMenuOpen(false);
                                            }}
                                            className={`w-full px-4 py-2 text-left text-sm cursor-pointer transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 ${postView === "liked"
                                                ? "font-semibold text-brand-red"
                                                : "text-foreground"
                                                }`}
                                        >
                                            Liked Posts
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPostView("commented");
                                                setIsPostViewMenuOpen(false);
                                            }}
                                            className={`w-full px-4 py-2 text-left text-sm cursor-pointer transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 ${postView === "commented"
                                                ? "font-semibold text-brand-red"
                                                : "text-foreground"
                                                }`}
                                        >
                                            Commented Posts
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <h2 className="py-0 text-xl font-bold text-foreground">
                                {profile.firstName}'s Posts
                            </h2>
                        )}
                    </div>

                    {isOwnProfile && (
                        <button
                            type="button"
                            onClick={() => setIsLogoutConfirmOpen(true)}
                            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-muted hover:bg-red-200/10 hover:text-red-500 transition-colors cursor-pointer"
                        >
                            <span>Log out</span>
                            <LogOut size={17} />
                        </button>
                    )}
                </div>

                {postsLoading ? (
                    <p className="text-muted text-sm">
                        Loading posts...
                    </p>
                ) : profilePosts.length === 0 ? (
                    <div className="bg-surface border border-border p-8 text-center">
                        <p className="font-medium text-foreground">
                            {isOwnProfile
                                ? postView === "posts"
                                    ? "You haven't posted anything yet."
                                    : postView === "liked"
                                        ? "You haven't liked any posts yet."
                                        : "You haven't commented on any posts yet."
                                : `${profile.firstName} hasn't posted anything yet.`}
                        </p>

                        <p className="text-sm text-muted mt-1">
                            Posts will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-0">
                        {profilePosts.map((post) => (
                            <Card key={post.id}>
                                <Post
                                    post={{
                                        ...post,
                                        isOwn: post.userId === user.userID,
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
                            src={previewProfilePicture ?? profile.profilePicture}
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
                            value={profile.email}
                            disabled
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-muted opacity-70 cursor-not-allowed"
                        />

                        <p className="text-xs text-muted mt-1">
                            Your HCDC email address cannot be changed.
                        </p>
                    </div>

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

            {/* Followers / Following modal */}
            <Modal
                isOpen={isFollowListOpen}
                onClose={() => setIsFollowListOpen(false)}
                title={
                    followListType === "followers"
                        ? "Followers"
                        : "Following"
                }
                maxWidth="max-w-md"
            >
                <div className="max-h-[60vh] overflow-y-auto">
                    {isLoadingFollowList ? (
                        <p className="py-6 text-center text-sm text-muted">
                            Loading users...
                        </p>
                    ) : followList.length === 0 ? (
                        <p className="py-6 text-center text-sm text-muted">
                            {followListType === "followers"
                                ? "No followers yet."
                                : "Not following anyone yet."}
                        </p>
                    ) : (
                        <div className="divide-y divide-border">
                            {followList.map((followUser) => (
                                <button
                                    key={followUser.userID}
                                    type="button"
                                    onClick={() =>
                                        handleOpenUserProfile(
                                            followUser.userID
                                        )
                                    }
                                    className="flex w-full items-center gap-3 p-3 text-left rounded-lg cursor-pointer transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
                                >
                                    <Avatar
                                        src={followUser.profilePicture}
                                        name={`${followUser.firstName} ${followUser.lastName}`}
                                        size="md"
                                    />

                                    <div className="flex flex-col min-w-0">
                                        <div>
                                            <span className="font-medium text-sm text-foreground">
                                                {followUser.firstName} {followUser.lastName}
                                            </span>
                                            {" "}
                                            <span className="text-xs text-muted truncate">
                                                @{followUser.email}
                                            </span>
                                        </div>

                                        <span className="text-xs text-muted">
                                            {followUser.roleName}
                                        </span>
                                    </div>

                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </Modal>

            {isLogoutConfirmOpen && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setIsLogoutConfirmOpen(false)}
                >
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="profile-logout-dialog-title"
                        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2
                            id="profile-logout-dialog-title"
                            className="text-lg font-bold text-foreground"
                        >
                            Log out?
                        </h2>

                        <p className="mt-2 text-sm text-muted">
                            Are you sure you want to log out of HCDC Social?
                        </p>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setIsLogoutConfirmOpen(false)}
                                className="rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-full bg-brand-red px-4 py-2 text-sm font-medium text-white hover:bg-brand-deep-red cursor-pointer"
                            >
                                Log out
                            </button>
                        </div>
                    </div>
                </div>
            )}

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