
// const jsonFields = [
//     "emiDetails",
//     "referenceContacts",
//     "loanDetails",
//     "bankDetails",
// ];

// const parseCustomerFormData = (req, res, next) => {
//     try {
//         if (!req.is("multipart/form-data")) {
//             return next();
//         }

//         for (const field of jsonFields) {
//             if (typeof req.body[field] === "string") {
//                 req.body[field] = JSON.parse(req.body[field]);
//             }
//         }

//         next();
//     } catch (error) {
//         return res.status(400).json({
//             success: false,
//             message: "Invalid customer form data. Please check nested fields.",
//         });
//     }
// };

// export default parseCustomerFormData;


const jsonFields = [
    "emiDetails",
    "referenceContacts",
    "loanDetails",
    "bankDetails",
];

const parseCustomerFormData = (req, res, next) => {
    try {
        console.log("Content-Type:", req.headers["content-type"]);
        console.log("Received form fields:", Object.keys(req.body));

        if (!req.is("multipart/form-data")) {
            return next();
        }

        for (const field of jsonFields) {
            console.log(`Checking ${field}:`, req.body[field]);

            if (typeof req.body[field] === "string") {
                req.body[field] = JSON.parse(req.body[field]);
            }
        }

        console.log("FormData parsing successful.");

        next();
    } catch (error) {
        console.error("FormData parsing error:", error);

        return res.status(400).json({
            success: false,
            message: "Invalid customer form data.",
            error: error.message,
        });
    }
};

export default parseCustomerFormData;
