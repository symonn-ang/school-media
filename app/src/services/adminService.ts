
import api from "./api";
import type {
    AdminUser,
    AdminReport,
    AdminAuditLog,
} from "../types/admin";

const adminService = {
    getAllUsers: async (status?: string) => {
        const response = await api.get<AdminUser[]>(
            "/Users/GetAllUsers",
            { params: status ? { status } : {} }
        );
        return response.data;
    },

    approveUser: async (id: number) => {
        return api.put(`/Users/ApproveUser/${id}`);
    },

    rejectUser: async (id: number) => {
        return api.put(`/Users/RejectUser/${id}`);
    },

    suspendUser: async (id: number) => {
        return api.put(`/Users/SuspendUser/${id}`);
    },

    reactivateUser: async (id: number) => {
        return api.put(`/Users/ReactivateUser/${id}`);
    },

    getAllReports: async () => {
        const response = await api.get<AdminReport[]>(
            "/Reports/GetAllReports"
        );
        return response.data;
    },

    getAllAuditLogs: async () => {
        const response = await api.get<AdminAuditLog[]>(
            "/AuditLogs/GetAllLogs"
        );
        return response.data;
    },

    getPendingReports: async () => {
        const response = await api.get<AdminReport[]>(
            "/Reports/GetPendingReports"
        );
        return response.data;
    },

    reviewReport: async (id: number, status: "Resolved" | "Rejected") => {
        return api.put(`/Reports/ReviewReport/${id}`, { status });
    },
    
};

export default adminService;
