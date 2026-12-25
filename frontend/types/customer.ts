
export type Gender = "Male" | "Female" | "Other" | "Prefer not to say";

export interface CustomerImage {
    url: string;
    publicId: string;
}

export interface ReferenceContact {
    name?: string;
    phone?: string;
}

export interface EmiDetails {
    amount?: number;
    startingDate?: string;
    endingDate?: string;
}

export interface LoanDetails {
    orp?: number;
    mr?: number;
    systemCharges?: number;
    loanAmount?: number;
    ltv?: number;
    flatRateOfInterest?: number;
    customerIRR?: number;
    dp?: number;
    pan?: string;
    payout?: number;
}

export interface BankDetails {
    bankName?: string;
    ifscCode?: string;
}

export interface Customer {
    _id: string;

    // Customer information
    name: string;
    fatherName?: string;
    phone: string;
    age?: number;
    gender?: Gender;
    address?: string;
    place?: string;
    notes?: string;

    // Images
    profileImage?: CustomerImage;
    rcImage?: CustomerImage;

    // Showroom and sale
    showroomName?: string;
    saleDate?: string;

    // Agreement information
    agreementNumber?: string;
    applicantId?: string;

    // Vehicle information
    model?: string;
    diAmount?: number;

    // EMI information
    emiDetails?: EmiDetails;

    // Reference contacts
    referenceContacts?: ReferenceContact[];

    // RC information
    rcNumber?: string;

    // Loan and bank information
    loanDetails?: LoanDetails;
    bankDetails?: BankDetails;

    // Audit information
    createdBy?: string;
    updatedBy?: string;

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
    gender?: Gender;
    place?: string;
    sort?: string;
}
