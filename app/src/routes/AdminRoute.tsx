import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute() {
    const { user } = useAuth();

    if (user?.roleName !== "Admin") {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

// test privs
// export default function AdminRoute() {
//     const { user } = useAuth();

//     const allowedRoles = ["Admin", "Student"];

//     if (!user || !allowedRoles.includes(user.roleName)) {
//         return <Navigate to="/" replace />;
//     }

//     return <Outlet />;
// }