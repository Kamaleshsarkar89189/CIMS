
import multer from "multer";

// Allowed image formats
const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

// Configure Multer
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(
            new Error("Only JPG, PNG and WEBP images are allowed."),
            false
        );
    }

    cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB per image
        files: 2,
    },
});

// Customer image upload fields
export const uploadCustomerImages = upload.fields([
    {
        name: "profileImage",
        maxCount: 1,
    },
    {
        name: "rcImage",
        maxCount: 1,
    },
]);
