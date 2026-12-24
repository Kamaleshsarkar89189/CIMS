
import express from "express";

import {
    getDashboardStats,
    getCustomerGrowth,
    getCustomerAgeDistribution,
} from "../controllers/dashboardController.js";

import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// GET DASHBOARD STATISTICS
router.get(
    "/stats",
    authorizeRoles("admin", "staff"),
    getDashboardStats
);

// GET MONTHLY CUSTOMER GROWTH
router.get(
    "/growth",
    authorizeRoles("admin", "staff"),
    getCustomerGrowth
);

// GET CUSTOMER AGE DISTRIBUTION
router.get(
    "/age-distribution",
    authorizeRoles("admin", "staff"),
    getCustomerAgeDistribution
);
export default router;
