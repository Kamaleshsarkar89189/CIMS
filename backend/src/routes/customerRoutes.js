
import express from "express";
import {
    createCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
} from "../controllers/customerController.js";
import validate from "../middleware/validateMiddleware.js";
import {
    createCustomerSchema,
    updateCustomerSchema,
    getCustomerByIdSchema,
    deleteCustomerSchema,
    getAllCustomersSchema,
} from "../validators/customerValidator.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
    "/",
    authorizeRoles("admin", "staff"),
    validate(createCustomerSchema),
    createCustomer
);

router.get(
    "/",
    authorizeRoles("admin", "staff"),
    validate(getAllCustomersSchema),
    getAllCustomers
);

router.get(
    "/:id",
    authorizeRoles("admin", "staff"),
    validate(getCustomerByIdSchema),
    getCustomerById
);

router.patch(
    "/:id",
    authorizeRoles("admin", "staff"),
    validate(updateCustomerSchema),
    updateCustomer
);

router.delete(
    "/:id",
    authorizeRoles("admin"),
    validate(deleteCustomerSchema),
    deleteCustomer
);


export default router;
