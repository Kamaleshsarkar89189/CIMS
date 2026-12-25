
// import express from "express";
// import {
//     createCustomer,
//     getAllCustomers,
//     getCustomerById,
//     updateCustomer,
//     deleteCustomer,
// } from "../controllers/customerController.js";
// import validate from "../middleware/validateMiddleware.js";
// import {
//     createCustomerSchema,
//     updateCustomerSchema,
//     getCustomerByIdSchema,
//     deleteCustomerSchema,
//     getAllCustomersSchema,
// } from "../validators/customerValidator.js";
// import { authorizeRoles } from "../middleware/roleMiddleware.js";

// const router = express.Router();

// router.post(
//     "/",
//     authorizeRoles("admin", "staff"),
//     validate(createCustomerSchema),
//     createCustomer
// );

// router.get(
//     "/",
//     authorizeRoles("admin", "staff"),
//     validate(getAllCustomersSchema),
//     getAllCustomers
// );

// router.get(
//     "/:id",
//     authorizeRoles("admin", "staff"),
//     validate(getCustomerByIdSchema),
//     getCustomerById
// );

// router.patch(
//     "/:id",
//     authorizeRoles("admin", "staff"),
//     validate(updateCustomerSchema),
//     updateCustomer
// );

// router.delete(
//     "/:id",
//     authorizeRoles("admin"),
//     validate(deleteCustomerSchema),
//     deleteCustomer
// );


// export default router;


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

import { uploadCustomerImages } from "../middleware/uploadMiddleware.js";

import parseCustomerFormData from "../middleware/parseCustomerFormData.js";

const router = express.Router();

// CREATE CUSTOMER
router.post(
    "/",
    authorizeRoles("admin", "staff"),
    uploadCustomerImages,
    parseCustomerFormData,
    validate(createCustomerSchema),
    createCustomer
);

// GET ALL CUSTOMERS
router.get(
    "/",
    authorizeRoles("admin", "staff"),
    validate(getAllCustomersSchema),
    getAllCustomers
);

// GET CUSTOMER BY ID
router.get(
    "/:id",
    authorizeRoles("admin", "staff"),
    validate(getCustomerByIdSchema),
    getCustomerById
);

// UPDATE CUSTOMER
router.patch(
    "/:id",
    authorizeRoles("admin", "staff"),
    uploadCustomerImages,
    parseCustomerFormData,
    validate(updateCustomerSchema),
    updateCustomer
);

// DELETE CUSTOMER
router.delete(
    "/:id",
    authorizeRoles("admin"),
    validate(deleteCustomerSchema),
    deleteCustomer
);

export default router;
