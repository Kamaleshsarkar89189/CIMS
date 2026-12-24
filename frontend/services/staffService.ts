
import api from "@/lib/axios";

export interface Staff {
    _id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
    lastLogin?: string | null;
    createdAt: string;
}

export interface CreateStaffData {
    name: string;
    email: string;
    password: string;
}

interface StaffListResponse {
    success: boolean;
    message: string;
    data: {
        staff: Staff[];
    };
}

// GET ALL STAFF
export const getAllStaff = async (): Promise<Staff[]> => {
    const response = await api.get<StaffListResponse>("/users/staff");

    return response.data.data.staff;
};

// CREATE STAFF
export const createStaff = async (data: CreateStaffData) => {
    const response = await api.post("/users/staff", data);

    return response.data;
};

// DEACTIVATE STAFF (SOFT DELETE)
export const deactivateStaff = async (id: string) => {
    const response = await api.delete(`/users/staff/${id}`);

    return response.data;
};
