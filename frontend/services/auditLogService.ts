
import api from "@/lib/axios";

export interface AuditLogUser {
    _id: string;
    name: string;
    email: string;
    role: string;
}

export interface AuditLogCustomer {
    _id: string;
    name: string;
    phone: string;
}

export interface AuditLog {
    _id: string;
    user: AuditLogUser | null;
    action: string;
    customer?: AuditLogCustomer | null;
    description: string;
    changes?: Record<string, unknown>;
    createdAt: string;
}

export interface AuditLogPagination {
    currentPage: number;
    totalPages: number;
    totalLogs: number;
    limit: number;
}

interface AuditLogResponse {
    success: boolean;
    message: string;
    data: {
        logs: AuditLog[];
        pagination: AuditLogPagination;
    };
}

export interface GetAuditLogsParams {
    page?: number;
    limit?: number;
}

// GET ALL AUDIT LOGS
export const getAuditLogs = async (
    params: GetAuditLogsParams = {}
) => {
    const response = await api.get<AuditLogResponse>("/audit-logs", {
        params,
    });

    return response.data.data;
};
