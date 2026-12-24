import axios from "axios";
import api from "@/lib/axios";

export interface DashboardStats {
    totalCustomers: number;
    customersAddedToday: number;
    customersAddedThisMonth: number;
    totalActiveStaff: number;
    totalInactiveStaff: number;
    maleCustomers: number;
    femaleCustomers: number;
    otherCustomers: number;
    preferNotToSayCustomers: number;
    customersWithoutGender: number;
}

export interface CustomerAgeDistribution {
    ageGroup: string;
    customers: number;
}

export interface CustomerGrowth {
    month: string;
    customers: number;
}

interface CustomerAgeDistributionResponse {
    success: boolean;
    message: string;
    data: {
        customerAgeDistribution: CustomerAgeDistribution[];
    };
}


interface CustomerGrowthResponse {
    success: boolean;
    message: string;
    data: {
        customerGrowth: CustomerGrowth[];
    };
}

interface DashboardStatsResponse {
    success: boolean;
    message: string;
    data: DashboardStats;
}

interface RecentCustomersResponse {
    success: boolean;
    message: string;
    data: {
        customers: RecentCustomer[];
        pagination: {
            currentPage: number;
            totalPages: number;
            totalCustomers: number;
            limit: number;
        };
    };
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
    const response = await api.get<DashboardStatsResponse>(
        "/dashboard/stats"
    );

    return response.data.data;
};


export interface RecentCustomer {
    _id: string;
    name: string;
    phone: string;
    createdAt: string;
}



export const getRecentCustomers = async (): Promise<RecentCustomer[]> => {
    try {
        const response = await api.get<RecentCustomersResponse>(
            "/customers",
            {
                params: {
                    page: 1,
                    limit: 5,
                    sort: "newest",
                },
            }
        );

        return response.data.data.customers;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error(
                "Recent Customers API Error:",
                error.response?.data
            );
        }

        throw error;
    }
};

export const getCustomerGrowth = async (): Promise<CustomerGrowth[]> => {
    const response = await api.get<CustomerGrowthResponse>(
        "/dashboard/growth"
    );

    return response.data.data.customerGrowth;
};



export const getCustomerAgeDistribution =
    async (): Promise<CustomerAgeDistribution[]> => {
        const response =
            await api.get<CustomerAgeDistributionResponse>(
                "/dashboard/age-distribution"
            );

        return response.data.data.customerAgeDistribution;
    };
