import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute() {
    const { user } = useAuth();

    if (user?.roleName !== "Admin") {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
