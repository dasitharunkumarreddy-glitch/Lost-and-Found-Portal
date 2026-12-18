
const { body } = require("express-validator");

const registerValidator = [
    body("name")
        .isString()
        .withMessage("Name must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Name is required"),

    body("email")
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address")
        .bail()
        .toLowerCase(),

    body("password")
        .isString()
        .bail()
        .isLength({ min: 8 })
        .withMessage("Password must contain at least 8 characters")
        .bail()
        .custom(value => Buffer.byteLength(value, "utf8") <= 72)
        .withMessage("Password cannot exceed 72 bytes")
];

const loginValidator = [
    body("role")
        .optional()
        .isIn(["student", "staff"])
        .withMessage("Select a valid account type"),

    body("email")
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address")
        .bail()
        .toLowerCase(),

    body("password")
        .isString()
        .bail()
        .notEmpty()
        .withMessage("Password is required")
        .bail()
        .custom(value => Buffer.byteLength(value, "utf8") <= 72)
        .withMessage("Password cannot exceed 72 bytes")
];

const staffRegisterValidator = [
    ...registerValidator,
    body("invitationCode")
        .isString()
        .withMessage("Invitation code is required")
        .bail()
        .isLength({ min: 1, max: 256 })
        .withMessage("Invitation code must be at most 256 characters")
        .bail()
        .custom(value => Buffer.byteLength(value, "utf8") <= 256)
        .withMessage("Invitation code must be at most 256 bytes")
];

module.exports = {
    registerValidator,
    loginValidator,
    staffRegisterValidator
};
