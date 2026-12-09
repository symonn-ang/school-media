import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import userService from "../../services/userService";

const pageTitles: Record<string, string> = {
    "/": "Home",
    "/explore": "Explore",
    "/notifications": "Notifications",
    "/events": "Events",
    "/profile": "My Profile",

    "/admin": "Admin Dashboard",
    "/admin/users": "User Management",
    "/admin/reports": "Report Moderation",
    "/admin/events": "Events Management",
    "/admin/programs": "Academic Programs",
    "/admin/logs": "Audit Logs",
};

export default function Topbar() {
    const location = useLocation();
    const navigate = useNavigate();

    const [profileName, setProfileName] = useState("");

    const isPostPage = location.pathname.startsWith("/posts/");
    const profileMatch = location.pathname.match(/^\/profile\/(\d+)$/);
    const profileUserId = profileMatch ? Number(profileMatch[1]) : null;
    const isProfilePage = location.pathname === "/profile" || profileUserId !== null;
    const isAdminPage = location.pathname.startsWith("/admin");
    const isAdminDashboard = location.pathname === "/admin";

    useEffect(() => {
        if (profileUserId === null) {
            setProfileName("");
            return;
        }

        let isMounted = true;

        userService.getProfile(profileUserId)
            .then((profile) => {
                if (isMounted) {
                    setProfileName(`${profile.firstName} ${profile.lastName}`);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setProfileName("Profile");
                }
            });

        return () => {
            isMounted = false;
        };
    }, [profileUserId]);

    const title = isPostPage
        ? "Post"
        : profileUserId !== null
            ? profileName || "Profile"
            : pageTitles[location.pathname] ?? "HCDC Social";

    return (
        <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-border px-4 sm:px-6 py-4">
            <div className="flex items-center gap-3">
                {(isPostPage || isProfilePage || (isAdminPage && !isAdminDashboard)) && (
                    <button
                        type="button"
                        onClick={() => {
                            if (isAdminPage) {
                                navigate("/admin");
                            } else {
                                navigate(-1);
                            }
                        }}
                        aria-label="Go back"
                        className="p-2 -ml-2 rounded-full text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                        <ArrowLeft size={20} />
                    </button>
                )}

                <h2 className="text-xl font-bold text-foreground">
                    {title}
                </h2>
            </div>
        </header>
    );
}
