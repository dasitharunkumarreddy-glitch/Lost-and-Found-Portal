
const express = require("express");

const {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem,
    getArchivedItems
} = require("../controllers/itemController");

const {
    protect
} = require("../middleware/authMiddleware");

const {
    authorize
} = require("../middleware/roleMiddleware");

const validate = require("../middleware/validateMiddleware");

const {
    itemIdValidator,
    createItemValidator,
    updateItemValidator
} = require("../validators/itemValidator");

const router = express.Router();

// Authentication required
router.use(protect);

// Create item
router.post(
    "/",
    createItemValidator,
    validate,
    createItem
);

// Get all items
router.get("/", getItems);

// Get archived items - Staff only
router.get(
    "/archived",
    authorize("staff"),
    getArchivedItems
);

// Get single item
router.get(
    "/:id",
    itemIdValidator,
    validate,
    getItemById
);

// Update item
router.patch(
    "/:id",
    updateItemValidator,
    validate,
    updateItem
);

// Delete item
router.delete(
    "/:id",
    itemIdValidator,
    validate,
    deleteItem
);

module.exports = router;
