
const { body, param } = require("express-validator");

const claimIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid claim ID")
];

const createClaimValidator = [
    body("itemId")
        .isMongoId()
        .withMessage("Invalid item ID"),

    body("description")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Ownership description is required")
        .bail()
        .isLength({ max: 1000 })
        .withMessage("Description cannot exceed 1000 characters")
];

const updateClaimValidator = [
    ...claimIdValidator,

    body("description")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Description is required")
        .bail()
        .isLength({ max: 1000 })
        .withMessage("Description cannot exceed 1000 characters")
];

const verifyClaimValidator = [
    ...claimIdValidator,

    body("status")
        .isIn(["approved", "rejected"])
        .withMessage("Status must be approved or rejected")
];

module.exports = {
    claimIdValidator,
    createClaimValidator,
    updateClaimValidator,
    verifyClaimValidator
};
