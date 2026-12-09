import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode
} from "react";

import notificationService from "../services/notificationService";

type NotificationContextType = {
    unreadCount: number;
    refreshUnreadCount: () => Promise<void>;
};

const NotificationContext = createContext<NotificationContextType | undefined>(
    undefined
);

export function NotificationProvider({ children }: { children: ReactNode }) {
    const [unreadCount, setUnreadCount] = useState(0);

    const refreshUnreadCount = useCallback(async () => {
        try {
            const count = await notificationService.getUnreadCount();
            setUnreadCount(count);
        } catch (error) {
            console.error("Failed to load unread notification count:", error);
        }
    }, []);

    useEffect(() => {
        refreshUnreadCount();

        const intervalId = window.setInterval(() => {
            if (document.visibilityState === "visible") {
                refreshUnreadCount();
            }
        }, 30000);

        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                refreshUnreadCount();
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            window.clearInterval(intervalId);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [refreshUnreadCount]);

    return (
        <NotificationContext.Provider
            value={{ unreadCount, refreshUnreadCount }}
        >
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);

    if (!context) {
        throw new Error(
            "useNotifications must be used within a NotificationProvider"
        );
    }

    return context;
}
