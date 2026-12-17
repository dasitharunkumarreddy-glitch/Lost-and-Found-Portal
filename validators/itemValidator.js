
const { body, param } = require("express-validator");

const itemIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid item ID")
];

const createItemValidator = [
    body("title")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Title is required"),

    body("description")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Description is required"),

    body("type")
        .isIn(["lost", "found"])
        .withMessage("Type must be lost or found"),

    body("category")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Category is required"),

    body("location")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Location is required")
];

const updateItemValidator = [
    ...itemIdValidator,

    body("title")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Title cannot be empty"),

    body("description")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Description cannot be empty"),

    body("type")
        .optional()
        .isIn(["lost", "found"])
        .withMessage("Type must be lost or found"),

    body("category")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Category cannot be empty"),

    body("location")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Location cannot be empty"),

    body("status")
        .not()
        .exists()
        .withMessage("Status cannot be modified directly"),

    body("reportedBy")
        .not()
        .exists()
        .withMessage("Reporter cannot be modified"),

    body("createdAt")
        .not()
        .exists()
        .withMessage("Creation date cannot be modified")
];

module.exports = {
    itemIdValidator,
    createItemValidator,
    updateItemValidator
};