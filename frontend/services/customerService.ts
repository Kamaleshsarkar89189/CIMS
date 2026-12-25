// import api from "@/lib/axios";
// import axios from "axios";

// export interface CreateCustomerData {
//     name: string;
//     phone: string;
//     age?: number;
//     gender?: string;
//     place?: string;
//     wardNumber?: string;
//     address?: string;
//     notes?: string;
// }

// // export const createCustomer = async (
// //     data: CreateCustomerData
// // ) => {
// //     const response = await api.post("/customers", data);
// //     return response.data;
// // };


// export interface Customer {
//     _id: string;
//     name: string;
//     phone: string;
//     age?: number;
//     gender?: string;
//     place?: string;
//     wardNumber?: string;
//     address?: string;
//     notes?: string;
//     createdAt: string;
//     updatedAt: string;
// }

// export interface CustomerPagination {
//     currentPage: number;
//     limit: number;
//     totalCustomers: number;
//     totalPages: number;
// }

// export interface GetCustomersParams {
//     page?: number;
//     limit?: number;
//     search?: string;
//     gender?: string;
//     place?: string;
//     wardNumber?: string;
//     sort?: string;
// }

// export const getCustomers = async (
//     params: GetCustomersParams = {}
// ) => {
//     const response = await api.get("/customers", {
//         params,
//     });

//     return response.data.data as {
//         customers: Customer[];
//         pagination: CustomerPagination;
//     };
// };


// export const getCustomerById = async (id: string) => {
//     const response = await api.get(`/customers/${id}`);

//     return response.data.data;
// };


// export const updateCustomer = async (
//     id: string,
//     data: Partial<CreateCustomerData>
// ) => {
//     const response = await api.patch(`/customers/${id}`, data);

//     return response.data;
// };

// export const createCustomer = async (
//     data: CreateCustomerData
// ) => {
//     try {
//         const response = await api.post("/customers", data);
//         return response.data;
//     } catch (error: unknown) {
//         if (axios.isAxiosError(error)) {
//             console.log("Status:", error.response?.status);
//             console.log("Error response:", error.response?.data);
//             console.log("Submitted data:", data);
//         }

//         throw error;
//     }
// };


// export const deleteCustomer = async (id: string) => {
//     const response = await api.delete(`/customers/${id}`);
//     return response.data;
// };


import api from "@/lib/axios";
import axios from "axios";

import type {
    Customer,
    CustomerPagination,
    GetCustomersParams,
    Gender,
    ReferenceContact,
    EmiDetails,
    LoanDetails,
    BankDetails,
} from "@/types/customer";

// Customer form data
export interface CreateCustomerData {
    name: string;
    fatherName?: string;
    phone: string;
    age?: number;
    gender?: Gender;
    address?: string;
    place?: string;
    notes?: string;

    showroomName?: string;
    saleDate?: string;

    agreementNumber?: string;
    applicantId?: string;

    model?: string;
    diAmount?: number;

    emiDetails?: EmiDetails;
    referenceContacts?: ReferenceContact[];

    rcNumber?: string;

    loanDetails?: LoanDetails;
    bankDetails?: BankDetails;

    profileImage?: File;
    rcImage?: File;
}

// Convert customer data into multipart FormData
const createCustomerFormData = (
    data: Partial<CreateCustomerData>
): FormData => {
    const formData = new FormData();

    const {
        profileImage,
        rcImage,
        emiDetails,
        referenceContacts,
        loanDetails,
        bankDetails,
        ...otherFields
    } = data;

    // Append ordinary fields
    Object.entries(otherFields).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, String(value));
        }
    });

    // Append nested JSON fields
    if (emiDetails !== undefined) {
        formData.append("emiDetails", JSON.stringify(emiDetails));
    }

    if (referenceContacts !== undefined) {
        formData.append(
            "referenceContacts",
            JSON.stringify(referenceContacts)
        );
    }

    if (loanDetails !== undefined) {
        formData.append("loanDetails", JSON.stringify(loanDetails));
    }

    if (bankDetails !== undefined) {
        formData.append("bankDetails", JSON.stringify(bankDetails));
    }

    // Append images
    if (profileImage) {
        formData.append("profileImage", profileImage);
    }

    if (rcImage) {
        formData.append("rcImage", rcImage);
    }

    return formData;
};

// GET ALL CUSTOMERS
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

// GET CUSTOMER BY ID
export const getCustomerById = async (
    id: string
): Promise<Customer> => {
    const response = await api.get(`/customers/${id}`);

    return response.data.data as Customer;
};

// CREATE CUSTOMER
export const createCustomer = async (
    data: CreateCustomerData
) => {
    try {
        const formData = createCustomerFormData(data);

        const response = await api.post("/customers", formData);

        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            console.error("Create customer error:", error.response?.data);
        }

        throw error;
    }
};

// UPDATE CUSTOMER
export const updateCustomer = async (
    id: string,
    data: Partial<CreateCustomerData>
) => {
    const formData = createCustomerFormData(data);

    const response = await api.patch(
        `/customers/${id}`,
        formData
    );

    return response.data;
};

// DELETE CUSTOMER
export const deleteCustomer = async (id: string) => {
    const response = await api.delete(`/customers/${id}`);

    return response.data;
};
