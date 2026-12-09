import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import RightSidebar from "./RightSidebar";
import MobileNav from "./MobileNav";
import { PostsProvider } from "../../context/PostsContext";
import { NotificationProvider } from "../../context/NotificationContext";

export default function AppLayout() {
    return (
        <PostsProvider>
            <NotificationProvider>
                <div className="min-h-screen bg-background text-foreground">
                    <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,640px)] xl:grid-cols-[220px_minmax(0,640px)_300px] justify-center max-w-[1440px] mx-auto">
                        <Sidebar />

                        <main className="min-w-0 min-h-screen border-x border-border pb-20 md:pb-0 bg-background">
                            <Topbar />

                            <div>
                                <Outlet />
                            </div>
                        </main>

                        <RightSidebar />
                    </div>

                    <MobileNav />
                </div>
            </NotificationProvider>
        </PostsProvider>
    );
}
