import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Users, Compass } from "lucide-react";
import type { KeyboardEvent } from "react";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PostFeed from "../features/posts/PostFeed";
import EditPostModal from "../features/posts/EditPostModal";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostsContext";

import userService, {
    type UserSearchResult,
} from "../services/userService";

import followService from "../services/followService";
import postService from "../services/postService";

import type { PostData } from "../features/posts/Post";

export default function ExplorePage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { user } = useAuth();
    const routeQuery = searchParams.get("q") ?? "";

    const {
        posts,
        postsLoading,
        postsError,
        editPost,
        toggleLike,
        removePost,
        reportPost,
    } = usePosts();

    const [searchQuery, setSearchQuery] = useState(routeQuery);
    const [activePostQuery, setActivePostQuery] = useState(routeQuery);

    const [users, setUsers] = useState<UserSearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const [searchedPostIds, setSearchedPostIds] = useState<number[]>([]);
    const [isSearchingPosts, setIsSearchingPosts] = useState(false);
    const [postSearchError, setPostSearchError] = useState("");
    const [postSearchVersion, setPostSearchVersion] = useState(0);

    const [processingFollow, setProcessingFollow] = useState<Set<number>>(
        new Set()
    );

    const [editingPost, setEditingPost] = useState<PostData | null>(null);

    const searchRequestId = useRef(0);
    const postSearchRequestId = useRef(0);

    // Search users after the user stops typing.
    useEffect(() => {
        const query = searchQuery.trim();
        const requestId = ++searchRequestId.current;

        if (!query) {
            setUsers([]);
            setIsSearching(false);
            setSearchError("");
            return;
        }

        const timeoutId = window.setTimeout(async () => {
            try {
                setIsSearching(true);
                setSearchError("");

                const results = await userService.searchUsers(query);

                // Ignore results from older searches.
                if (requestId === searchRequestId.current) {
                    setUsers(results);
                }
            } catch (error) {
                console.error("Failed to search users:", error);

                if (requestId === searchRequestId.current) {
                    setUsers([]);
                    setSearchError("Unable to search users. Please try again.");
                }
            } finally {
                if (requestId === searchRequestId.current) {
                    setIsSearching(false);
                }
            }
        }, 350);

        return () => window.clearTimeout(timeoutId);
    }, [searchQuery]);

    // Search posts only when the user submits the search with Enter.
    useEffect(() => {
        const query = activePostQuery.trim();
        const requestId = ++postSearchRequestId.current;

        if (!query) {
            setSearchedPostIds([]);
            setIsSearchingPosts(false);
            setPostSearchError("");
            return;
        }

        let isActive = true;

        const searchPosts = async () => {
            try {
                setIsSearchingPosts(true);
                setPostSearchError("");

                const results = await postService.searchPosts(query);

                if (isActive && requestId === postSearchRequestId.current) {
                    setSearchedPostIds(results.map(post => post.postID));
                }
            } catch (error) {
                console.error("Failed to search posts:", error);

                if (isActive && requestId === postSearchRequestId.current) {
                    setSearchedPostIds([]);
                    setPostSearchError(
                        "Unable to search posts. Please try again."
                    );
                }
            } finally {
                if (isActive && requestId === postSearchRequestId.current) {
                    setIsSearchingPosts(false);
                }
            }
        };

        searchPosts();

        return () => {
            isActive = false;
        };
    }, [activePostQuery, postSearchVersion]);

    useEffect(() => {
        setSearchQuery(routeQuery);
        setActivePostQuery(routeQuery);
    }, [routeQuery]);

    // Keep the backend search order while using the latest PostsContext data.
    const displayedPosts = activePostQuery
        ? searchedPostIds
            .map(postId => posts.find(post => post.id === postId))
            .filter((post): post is PostData => post !== undefined)
        : posts;

    const handleSearchKeyDown = (
        e: KeyboardEvent<HTMLInputElement>
    ) => {
        if (e.key === "Enter") {
            e.preventDefault();

            const query = searchQuery.trim();

            if (!query) return;

            setSearchParams({ q: query });
            setActivePostQuery(query);
            setPostSearchVersion((current) => current + 1);
        }
    };

    const handleFollowToggle = async (targetUser: UserSearchResult) => {
        const userId = targetUser.userID;

        if (processingFollow.has(userId)) return;

        setProcessingFollow(current => new Set(current).add(userId));

        try {
            if (targetUser.isFollowing) {
                await followService.unfollowUser(userId);
            } else {
                await followService.followUser(userId);
            }

            setUsers(currentUsers =>
                currentUsers.map(searchUser =>
                    searchUser.userID === userId
                        ? {
                            ...searchUser,
                            isFollowing: !searchUser.isFollowing,
                        }
                        : searchUser
                )
            );
        } catch (error) {
            console.error("Failed to update follow status:", error);
            alert("Unable to update follow status. Please try again.");
        } finally {
            setProcessingFollow(current => {
                const updated = new Set(current);
                updated.delete(userId);
                return updated;
            });
        }
    };

    const handleOpenProfile = (userId: number) => {
        navigate(`/profile/${userId}`);
    };

    const handleOpenPost = (postId: number) => {
        navigate(`/posts/${postId}`);
    };

    const handleLike = (postId: number) => {
        toggleLike(postId);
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
            alert("Unable to report this post. Please try again.");
        }
    };

    const handleSaveEdit = async (
        content: string,
        image: File | null,
        removeImage: boolean
    ) => {
        if (!editingPost) return;

        await editPost(editingPost.id, content, image, removeImage);
        setEditingPost(null);

        // Refresh the active post search in case the edited content
        // no longer matches the submitted keywords.
        if (activePostQuery) {
            setPostSearchVersion(current => current + 1);
        }
    };

    return (
        <div className="space-y-6">
            {/* People Search */}
            <section>
                <Card className="p-4">
                    <div className="relative">
                        <Search
                            size={20}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />

                        <input
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            placeholder="Search..."
                            className="w-full rounded-lg border border-border bg-background py-3 pl-10 pr-4 text-foreground placeholder:text-muted outline-none transition-colors focus:border-brand-red"
                        />
                    </div>

                    {searchQuery.trim() === "" ? (
                        <div className="py-8 text-center">
                            <Search
                                size={30}
                                className="mx-auto text-muted mb-3"
                            />
                            <p className="text-sm text-muted mt-1">
                                Enter keywords to find users or posts.
                            </p>
                        </div>
                    ) : isSearching ? (
                        <p className="py-8 text-center text-sm text-muted">
                            Searching...
                        </p>
                    ) : searchError ? (
                        <p className="py-8 text-center text-sm text-red-500">
                            {searchError}
                        </p>
                    ) : users.length === 0 ? (
                        <div className="py-8 text-center">
                            <p className="font-medium text-foreground">
                                No users found
                            </p>
                            <p className="text-sm text-muted mt-1">
                                Try searching with another name.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-4 divide-y divide-border">
                            {users.map(searchUser => {
                                const fullName =
                                    `${searchUser.firstName} ${searchUser.lastName}`;

                                const isProcessing =
                                    processingFollow.has(searchUser.userID);

                                return (
                                    <div
                                        key={searchUser.userID}
                                        className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleOpenProfile(searchUser.userID)
                                            }
                                            className="shrink-0 cursor-pointer"
                                            aria-label={`View ${fullName}'s profile`}
                                        >
                                            <Avatar
                                                src={searchUser.profilePicture}
                                                name={fullName}
                                                size="lg"
                                            />
                                        </button>

                                        <div className="flex-1 min-w-0">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleOpenProfile(searchUser.userID)
                                                }
                                                className="block max-w-full truncate text-left font-semibold text-foreground hover:underline"
                                            >
                                                {fullName}
                                            </button>

                                            <p className="text-sm text-muted truncate">
                                                {searchUser.email}
                                            </p>

                                            <p className="text-xs text-muted mt-0.5">
                                                {searchUser.roleName}
                                            </p>
                                        </div>

                                        <Button
                                            size="md"
                                            disabled={isProcessing}
                                            onClick={() =>
                                                handleFollowToggle(searchUser)
                                            }
                                            className="shrink-0 min-w-24"
                                        >
                                            {isProcessing
                                                ? "Please wait..."
                                                : searchUser.isFollowing
                                                    ? "Following"
                                                    : "Follow"}
                                        </Button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </Card>
            </section>

            {/* Discover Posts */}
            <section>
                <div className="flex items-center gap-2 mb-6 ml-3">
                    <Compass size={22} className="text-brand-red" />
                    <h2 className="text-xl font-bold text-foreground">
                        Discover Posts
                    </h2>
                </div>

                {postsLoading ? (
                    <Card className="p-8 text-center">
                        <p className="text-muted">Loading posts...</p>
                    </Card>
                ) : postsError ? (
                    <Card className="p-8 text-center">
                        <p className="text-sm text-red-500">{postsError}</p>
                    </Card>
                ) : isSearchingPosts ? (
                    <Card className="p-8 text-center">
                        <p className="text-muted">Searching posts...</p>
                    </Card>
                ) : postSearchError ? (
                    <Card className="p-8 text-center">
                        <p className="text-sm text-red-500">
                            {postSearchError}
                        </p>
                    </Card>
                ) : activePostQuery && displayedPosts.length === 0 ? (
                    <Card className="p-8 text-center">
                        <p className="font-medium text-foreground">
                            No matching posts found
                        </p>
                        <p className="text-sm text-muted mt-1">
                            Try searching with different keywords.
                        </p>
                    </Card>
                ) : (
                    <PostFeed
                        posts={displayedPosts}
                        onOpen={handleOpenPost}
                        onLike={handleLike}
                        onComment={handleComment}
                        onDelete={handleDelete}
                        onReport={handleReport}
                        onEdit={post => setEditingPost(post)}
                        isAdmin={user?.roleName === "Admin"}
                    />
                )}
            </section>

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
