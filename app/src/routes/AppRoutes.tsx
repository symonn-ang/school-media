import { Routes, Route } from "react-router-dom";
import RegisterPage from "../pages/RegisterPage";
import AppLayout from "../components/layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import AdminRoute from "./AdminRoute";
import LoginPage from "../pages/LoginPage";
import HomePage from "../pages/HomePage";
import PostPage from "../pages/PostPage";
import PlaceholderPage from "../pages/PlaceholderPage";
import ProfilePage from "../pages/ProfilePage";
import NotificationPage from "../pages/NotificationPage";
import ExplorePage from "../pages/ExplorePage";
import EventsPage from "../pages/EventsPage";
import AdminDashboard from "../pages/admin/AdminDashboard";
import UserApprovalPage from "../pages/admin/UserApprovalPage";
import ReportsPage from "../pages/admin/ReportsPage";  
import EventsManagementPage from "../pages/admin/EventsManagementPage"; 
import ProgramsManagementPage from "../pages/admin/ProgramsManagementPage";
import AuditLogsPage from "../pages/admin/AuditLogsPage";

export default function AppRoutes() {
    return (
        <Routes>
            <Route element={<GuestRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/posts/:postId" element={<PostPage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route path="/for-you" element={<PlaceholderPage title="For You" />} />
                    <Route path="/notifications" element={<NotificationPage />} />
                    <Route path="/events" element={<EventsPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/profile/:userId" element={<ProfilePage />} />

                    <Route element={<AdminRoute />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/users" element={<UserApprovalPage />} />
                        <Route path="/admin/reports" element={<ReportsPage />} />
                        <Route path="/admin/events" element={<EventsManagementPage />} />
                        <Route path="/admin/programs" element={<ProgramsManagementPage />} />
                        <Route path="/admin/logs" element={<AuditLogsPage />} />
                    </Route>
                </Route>
            </Route>

            <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
        </Routes>
    );
}