import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Heart,
    MessageCircle,
    UserPlus,
    CheckCheck,
    Trash2,
    Bell
} from "lucide-react";

import Card from "../components/ui/Card";
import Avatar from "../components/ui/Avatar";
import notificationService from "../services/notificationService";
import type { NotificationResponse } from "../types/notification";
import { useNotifications } from "../context/NotificationContext";

export default function NotificationPage() {
    const navigate = useNavigate();
    const { refreshUnreadCount } = useNotifications();

    const [notifications, setNotifications] = useState<NotificationResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isMarkingAll, setIsMarkingAll] = useState(false);
    const [visibleCount, setVisibleCount] = useState(5);


    const loadNotifications = useCallback(async (showLoading = true) => {
        try {
            if (showLoading) {
                setError(null);
                setIsLoading(true);
            }

            const data = await notificationService.getMyNotifications();

            setNotifications(data);
        } catch (error) {
            console.error("Failed to load notifications:", error);

            // Only show the error message for initial loads or manual retries.
            if (showLoading) {
                setError("Unable to load notifications. Please try again.");
            }
        } finally {
            if (showLoading) {
                setIsLoading(false);
            }
        }
    }, []);


    useEffect(() => {
        loadNotifications();
    }, [loadNotifications]);


    useEffect(() => {
        const intervalId = window.setInterval(() => {
            if (document.visibilityState === "visible") {
                loadNotifications(false);
            }
        }, 30000);

        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                loadNotifications(false);
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            window.clearInterval(intervalId);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [loadNotifications]);


    const unreadCount = notifications.filter(
        notification => !notification.isRead
    ).length;

    const sortedNotifications = [...notifications].sort(
        (a, b) => Number(a.isRead) - Number(b.isRead)
    );

    const visibleNotifications = sortedNotifications.slice(0, visibleCount);

    const getNotificationMessage = (notification: NotificationResponse) => {
        switch (notification.notificationType) {
            case "PostLiked":
                return "liked your post";

            case "Commented":
                return "commented on your post";

            case "CommentLiked":
                return "liked your comment";

            case "Followed":
                return "started following you";

            default:
                return "interacted with you";
        }
    };

    const getNotificationIcon = (notification: NotificationResponse) => {
        switch (notification.notificationType) {
            case "PostLiked":
            case "CommentLiked":
                return <Heart size={18} />;

            case "Commented":
                return <MessageCircle size={18} />;

            case "Followed":
                return <UserPlus size={18} />;

            default:
                return <Bell size={18} />;
        }
    };

    const formatDate = (date: string) => {
        const utcDate = new Date(`${date}Z`);

        if (Number.isNaN(utcDate.getTime())) {
            return "";
        }

        return utcDate.toLocaleString("en-PH", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Manila"
        });
    };

    const handleActorClick = (actorID: number) => {
        navigate(`/profile/${actorID}`);
    };

    const handleNotificationClick = async (
        notification: NotificationResponse
    ) => {
        try {
            if (!notification.isRead) {
                await notificationService.markAsRead(
                    notification.notificationID
                );

                setNotifications(current =>
                    current.map(item =>
                        item.notificationID === notification.notificationID
                            ? { ...item, isRead: true }
                            : item
                    )
                );
                await refreshUnreadCount();
            }

            if (notification.notificationType === "Followed") {
                navigate(`/profile/${notification.actorID}`);
                return;
            }

            if (notification.postID) {
                if (notification.commentID) {
                    navigate(
                        `/posts/${notification.postID}?commentId=${notification.commentID}`
                    );
                } else {
                    navigate(`/posts/${notification.postID}`);
                }

                return;
            }

            // Fallback if the notification has no associated post.
            navigate(`/profile/${notification.actorID}`);
        } catch (error) {
            console.error("Failed to open notification:", error);
            setError("Unable to open this notification. Please try again.");
        }
    };

    const handleMarkAllAsRead = async () => {
        if (unreadCount === 0 || isMarkingAll) return;

        try {
            setIsMarkingAll(true);

            await notificationService.markAllAsRead();

            setNotifications(current =>
                current.map(notification => ({
                    ...notification,
                    isRead: true
                }))
            );
            await refreshUnreadCount();
        } catch (error) {
            console.error("Failed to mark notifications as read:", error);
            setError("Unable to mark all notifications as read.");
        } finally {
            setIsMarkingAll(false);
        }
    };

    const handleDelete = async (
        notificationID: number
    ) => {
        try {
            await notificationService.deleteNotification(notificationID);

            setNotifications(current =>
                current.filter(
                    notification => notification.notificationID !== notificationID
                )
            );
            await refreshUnreadCount();
        } catch (error) {
            console.error("Failed to delete notification:", error);
            setError("Unable to delete this notification. Please try again.");
        }
    };

    return (
        <div className="space-y-0">
            {/* Page heading */}
            <div className="flex items-center justify-between gap-3 p-5">
                <div>

                    <p className="text-sm text-muted mt-1">
                        {unreadCount > 0
                            ? `You have ${unreadCount} unread ${unreadCount === 1 ? "notification" : "notifications"}.`
                            : "You're all caught up."}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0 || isMarkingAll}
                    className="flex items-center gap-2 text-sm font-medium leading-tight hover:text-brand-red disabled:text-muted disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                    <CheckCheck size={17} />
                    <span>
                        {isMarkingAll ? "Marking..." : "Mark all as read"}
                    </span>
                </button>
            </div>

            {/* Error message */}
            {error && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                    <p className="text-sm text-red-500">{error}</p>

                    <button
                        type="button"
                        onClick={() => loadNotifications()}
                        className="text-sm font-medium text-brand-red hover:underline cursor-pointer whitespace-nowrap"
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Loading */}
            {isLoading ? (
                <Card className="p-8 text-center">
                    <p className="text-sm text-muted">
                        Loading notifications...
                    </p>
                </Card>
            ) : notifications.length === 0 ? (
                /* Empty state */
                <Card className="p-10 text-center">
                    <div className="flex justify-center mb-3">
                        <div className="rounded-full bg-background p-4">
                            <Bell size={28} className="text-muted" />
                        </div>
                    </div>

                    <h2 className="text-lg font-bold text-foreground">
                        No notifications yet
                    </h2>

                    <p className="text-sm text-muted mt-2">
                        When someone likes, comments on, or follows you,
                        you'll see it here.
                    </p>
                </Card>
            ) : (
                /* Notifications list */
                <div className="space-y-0">
                    {visibleNotifications.map(notification => (
                        <Card
                            key={notification.notificationID}
                            onClick={() => handleNotificationClick(notification)}
                            className={`transition-colors cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 ${!notification.isRead
                                ? "bg-brand-red/5 border-brand-red/20"
                                : ""
                                }`}
                        >

                            <div className="flex items-center gap-3 p-4 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                                {/* Clickable profile picture */}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleActorClick(notification.actorID);
                                    }}
                                    aria-label={`View ${notification.actorFirstName} ${notification.actorLastName}'s profile`}
                                    className="shrink-0 cursor-pointer"
                                >
                                    <Avatar
                                        name={`${notification.actorFirstName} ${notification.actorLastName}`}
                                        src={notification.actorProfilePicture}
                                        size="lg"
                                    />
                                </button>

                                {/* Notification text */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-foreground">
                                        {/* Clickable actor name */}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleActorClick(notification.actorID);
                                            }}
                                            className="font-bold hover:underline cursor-pointer"
                                        >
                                            {notification.actorFirstName}{" "}
                                            {notification.actorLastName}
                                        </button>{" "}

                                        <span>
                                            {getNotificationMessage(notification)}
                                        </span>
                                    </p>

                                    <p className="text-xs text-muted mt-1">
                                        {formatDate(notification.createdAt)}
                                    </p>
                                </div>

                                {/* Notification icon */}
                                <div className="shrink-0 text-brand-red">
                                    {getNotificationIcon(notification)}
                                </div>

                                {!notification.isRead && (
                                    <span
                                        className="w-2.5 h-2.5 rounded-full bg-brand-red shrink-0"
                                        aria-label="Unread"
                                    />
                                )}

                                {/* Delete notification */}
                                <button
                                    type="button"
                                    aria-label="Delete notification"
                                    title="Delete notification"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDelete(notification.notificationID);
                                    }}
                                    className="shrink-0 rounded-full p-2 text-muted hover:bg-background hover:text-brand-red transition-colors cursor-pointer"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>

                        </Card>
                    ))}
                    {visibleCount < notifications.length && (
                        <div className="flex justify-center py-5">
                            <button
                                type="button"
                                onClick={() => setVisibleCount(current => current + 5)}
                                className="text-sm font-medium text-brand-red hover:text-brand-deep-red hover:underline cursor-pointer transition-colors"
                            >
                                Show more
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
