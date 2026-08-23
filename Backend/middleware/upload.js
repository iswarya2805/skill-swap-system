const multer = require("multer");
const path = require("path");

// Storage configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },

    filename: function (req, file, cb) {
        const uniqueName =
            Date.now() + path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

// File filter
const fileFilter = (req, file, cb) => {

    if (
        file.mimetype === "image/jpeg" ||
        file.mimetype === "image/png" ||
        file.mimetype === "image/jpg"
    ) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG and PNG images are allowed"), false);
    }

};

const upload = multer({
    storage,
    fileFilter,
});

const lessonFileFilter = (req, file, cb) => {
    const allowedTypes = [
        "video/mp4", "video/webm", "video/quicktime",
        "application/pdf", "text/plain",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];
    if (allowedTypes.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Upload MP4, WebM, MOV, PDF, TXT, DOC, or DOCX files only."), false);
};

const lessonUpload = multer({
    storage,
    fileFilter: lessonFileFilter,
    limits: { fileSize: 50 * 1024 * 1024 }
});

const tutorUpload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/png", "image/jpg", "image/webp", "video/mp4", "video/webm", "video/quicktime", "application/pdf", "text/plain", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
        if (allowed.includes(file.mimetype)) cb(null, true);
        else cb(new Error("Unsupported tutor session file type"), false);
    },
    limits: { fileSize: 50 * 1024 * 1024 }
});

module.exports = upload;
module.exports.lessonUpload = lessonUpload;
module.exports.tutorUpload = tutorUpload;
