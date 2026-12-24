
// import Customer from "../models/Customer.js";
// import User from "../models/User.js";

// // GET DASHBOARD STATISTICS
// export const getDashboardStats = async (req, res) => {
//     try {
//         // Calculate today's starting time
//         const today = new Date();
//         today.setHours(0, 0, 0, 0);

//         // Calculate the beginning of the current month
//         const startOfMonth = new Date(
//             today.getFullYear(),
//             today.getMonth(),
//             1
//         );

//         // Fetch dashboard statistics
//         const [
//             totalCustomers,
//             customersAddedToday,
//             customersAddedThisMonth,
//             totalActiveStaff,
//         ] = await Promise.all([
//             Customer.countDocuments(),

//             Customer.countDocuments({
//                 createdAt: { $gte: today },
//             }),

//             Customer.countDocuments({
//                 createdAt: { $gte: startOfMonth },
//             }),

//             User.countDocuments({
//                 role: "staff",
//                 isActive: true,
//             }),
//         ]);

//         // Return dashboard statistics
//         res.status(200).json({
//             success: true,
//             message: "Dashboard statistics retrieved successfully.",
//             data: {
//                 totalCustomers,
//                 customersAddedToday,
//                 customersAddedThisMonth,
//                 totalActiveStaff,
//             },
//         });
//     } catch (error) {
//         console.error("Dashboard statistics error:", error.message);

//         res.status(500).json({
//             success: false,
//             message: "Unable to retrieve dashboard statistics.",
//         });
//     }
// };



import Customer from "../models/Customer.js";
import User from "../models/User.js";

// GET DASHBOARD STATISTICS
export const getDashboardStats = async (req, res) => {
    try {
        // Step 1: Calculate India timezone boundaries
        const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

        const indiaNow = new Date(Date.now() + INDIA_OFFSET_MS);

        const startOfToday = new Date(
            Date.UTC(
                indiaNow.getUTCFullYear(),
                indiaNow.getUTCMonth(),
                indiaNow.getUTCDate()
            ) - INDIA_OFFSET_MS
        );

        const startOfMonth = new Date(
            Date.UTC(
                indiaNow.getUTCFullYear(),
                indiaNow.getUTCMonth(),
                1
            ) - INDIA_OFFSET_MS
        );

        // Step 2: Fetch customer gender statistics
        const genderStatistics = await Customer.aggregate([
            {
                $group: {
                    _id: {
                        $ifNull: ["$gender", "Unspecified"],
                    },
                    count: { $sum: 1 },
                },
            },
        ]);

        // Step 3: Convert gender statistics into readable values
        const genderCounts = {
            maleCustomers: 0,
            femaleCustomers: 0,
            otherCustomers: 0,
            preferNotToSayCustomers: 0,
            customersWithoutGender: 0,
        };

        for (const item of genderStatistics) {
            switch (item._id) {
                case "Male":
                    genderCounts.maleCustomers = item.count;
                    break;

                case "Female":
                    genderCounts.femaleCustomers = item.count;
                    break;

                case "Other":
                    genderCounts.otherCustomers = item.count;
                    break;

                case "Prefer not to say":
                    genderCounts.preferNotToSayCustomers = item.count;
                    break;

                case "Unspecified":
                case "":
                    genderCounts.customersWithoutGender += item.count;
                    break;
            }
        }

        // Step 4: Fetch dashboard statistics
        const [
            totalCustomers,
            customersAddedToday,
            customersAddedThisMonth,
            totalActiveStaff,
            totalInactiveStaff,
        ] = await Promise.all([
            Customer.countDocuments(),

            Customer.countDocuments({
                createdAt: { $gte: startOfToday },
            }),

            Customer.countDocuments({
                createdAt: { $gte: startOfMonth },
            }),

            User.countDocuments({
                role: "staff",
                isActive: true,
            }),

            User.countDocuments({
                role: "staff",
                isActive: false,
            }),
        ]);

        // Step 5: Return dashboard statistics
        res.status(200).json({
            success: true,
            message: "Dashboard statistics retrieved successfully.",
            data: {
                totalCustomers,
                customersAddedToday,
                customersAddedThisMonth,
                totalActiveStaff,
                totalInactiveStaff,
                ...genderCounts,
            },
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve dashboard statistics.",
        });
    }
};


// GET MONTHLY CUSTOMER GROWTH
export const getCustomerGrowth = async (req, res) => {
    try {
        // Step 1: Calculate the current month in India timezone
        const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

        const indiaNow = new Date(Date.now() + INDIA_OFFSET_MS);

        const currentYear = indiaNow.getUTCFullYear();
        const currentMonth = indiaNow.getUTCMonth();

        // Step 2: Calculate the date range for the last 12 months
        const startDate = new Date(
            Date.UTC(currentYear, currentMonth - 11, 1) -
            INDIA_OFFSET_MS
        );

        const endDate = new Date(
            Date.UTC(currentYear, currentMonth + 1, 1) -
            INDIA_OFFSET_MS
        );

        // Step 3: Aggregate monthly customer registrations
        const growthData = await Customer.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate,
                    },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$createdAt",
                            timezone: "Asia/Kolkata",
                        },
                    },
                    customers: { $sum: 1 },
                },
            },
            {
                $sort: {
                    _id: 1,
                },
            },
        ]);

        // Step 4: Convert aggregation results into a lookup map
        const growthMap = new Map(
            growthData.map((item) => [
                item._id,
                item.customers,
            ])
        );

        // Step 5: Generate all 12 months, including empty months
        const customerGrowth = [];

        for (let i = 11; i >= 0; i--) {
            const date = new Date(
                Date.UTC(currentYear, currentMonth - i, 1)
            );

            const year = date.getUTCFullYear();
            const month = String(
                date.getUTCMonth() + 1
            ).padStart(2, "0");

            const monthKey = `${year}-${month}`;

            const monthLabel = date.toLocaleString("en-IN", {
                month: "short",
                year: "numeric",
                timeZone: "UTC",
            });

            customerGrowth.push({
                month: monthLabel,
                customers: growthMap.get(monthKey) || 0,
            });
        }

        // Step 6: Send response
        res.status(200).json({
            success: true,
            message: "Customer growth retrieved successfully.",
            data: {
                customerGrowth,
            },
        });

    } catch (error) {
        console.error("Customer growth error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve customer growth.",
        });
    }
};


// GET CUSTOMER AGE DISTRIBUTION
export const getCustomerAgeDistribution = async (req, res) => {
    try {
        const ageGroups = [
            { label: "Under 18", min: 0, max: 17 },
            { label: "18-25", min: 18, max: 25 },
            { label: "26-35", min: 26, max: 35 },
            { label: "36-45", min: 36, max: 45 },
            { label: "46-60", min: 46, max: 60 },
            { label: "Above 60", min: 61, max: null },
        ];

        const ageStatistics = await Customer.aggregate([
            {
                $match: {
                    age: { $type: "number", $gte: 0 },
                },
            },
            {
                $bucket: {
                    groupBy: "$age",
                    boundaries: [0, 18, 26, 36, 46, 61, Infinity],
                    default: "Other",
                    output: {
                        customers: { $sum: 1 },
                    },
                },
            },
        ]);

        const ageMap = new Map(
            ageStatistics.map((item) => [
                item._id,
                item.customers,
            ])
        );

        const customerAgeDistribution = ageGroups.map((group) => ({
            ageGroup: group.label,
            customers: ageMap.get(group.min) || 0,
        }));

        res.status(200).json({
            success: true,
            message: "Customer age distribution retrieved successfully.",
            data: {
                customerAgeDistribution,
            },
        });

    } catch (error) {
        console.error("Customer age distribution error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve customer age distribution.",
        });
    }
};
