import api from "@/lib/axios";
import axios from "axios";

export interface CreateCustomerData {
    name: string;
    phone: string;
    age?: number;
    gender?: string;
    place?: string;
    wardNumber?: string;
    address?: string;
    notes?: string;
}

// export const createCustomer = async (
//     data: CreateCustomerData
// ) => {
//     const response = await api.post("/customers", data);
//     return response.data;
// };


export interface Customer {
    _id: string;
    name: string;
    phone: string;
    age?: number;
    gender?: string;
    place?: string;
    wardNumber?: string;
    address?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CustomerPagination {
    currentPage: number;
    limit: number;
    totalCustomers: number;
    totalPages: number;
}

export interface GetCustomersParams {
    page?: number;
    limit?: number;
    search?: string;
    gender?: string;
    place?: string;
    wardNumber?: string;
    sort?: string;
}

export const getCustomers = async (
    params: GetCustomersParams = {}
) => {
    const response = await api.get("/customers", {
        params,
    });

    return response.data.data as {
        customers: Customer[];
        pagination: CustomerPagination;
    };
};


export const getCustomerById = async (id: string) => {
    const response = await api.get(`/customers/${id}`);

    return response.data.data;
};


export const updateCustomer = async (
    id: string,
    data: Partial<CreateCustomerData>
) => {
    const response = await api.patch(`/customers/${id}`, data);

    return response.data;
};

export const createCustomer = async (
    data: CreateCustomerData
) => {
    try {
        const response = await api.post("/customers", data);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            console.log("Status:", error.response?.status);
            console.log("Error response:", error.response?.data);
            console.log("Submitted data:", data);
        }

        throw error;
    }
};


export const deleteCustomer = async (id: string) => {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
};
