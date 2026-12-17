
const Item = require("../models/Item");
const { getArchiveCutoff } = require("../utils/itemAge");

// Validate MongoDB ID
const validId = (id) => /^[a-fA-F0-9]{24}$/.test(id);

// Only active, unexpired items
const activeFilter = () => ({
    status: "active",
    createdAt: { $gt: getArchiveCutoff() }
});

// Owner or staff permission
const ownerFilter = (user) => {
    return user.role === "staff"
        ? {}
        : { reportedBy: user._id };
};

// Handle unexpected errors
const handleError = (res, error) => {
    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    console.error(error.message);

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

// CREATE ITEM
const createItem = async (req, res) => {
    try {
        const {
            title,
            description,
            type,
            category,
            location
        } = req.body || {};

        const fields = [
            title,
            description,
            type,
            category,
            location
        ];

        if (fields.some(
            value => typeof value !== "string" || !value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: "All item fields are required"
            });
        }

        const item = await Item.create({
            title,
            description,
            type,
            category,
            location,
            reportedBy: req.user._id,
            status: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Item reported successfully",
            item
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET ALL ACTIVE ITEMS
const getItems = async (req, res) => {
    try {
        const items = await Item.find(activeFilter())
            .populate("reportedBy", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET SINGLE ITEM
const getItemById = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID"
            });
        }

        const item = await Item.findOne({
            _id: req.params.id,
            ...activeFilter()
        }).populate("reportedBy", "name");

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Active item not found"
            });
        }

        return res.status(200).json({
            success: true,
            item
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE ITEM
const updateItem = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID"
            });
        }

        const body = req.body || {};

        const allowedFields = [
            "title",
            "description",
            "category",
            "location"
        ];

        const keys = Object.keys(body);

        if (
            keys.length === 0 ||
            keys.some(key => !allowedFields.includes(key))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid update fields"
            });
        }

        const updates = {};

        for (const key of keys) {
            if (
                typeof body[key] !== "string" ||
                !body[key].trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid field value"
                });
            }

            updates[key] = body[key];
        }

        const item = await Item.findOneAndUpdate(
            {
                _id: req.params.id,
                ...activeFilter(),
                ...ownerFilter(req.user)
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found or access denied"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Item updated successfully",
            item
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE ITEM (SOFT DELETE)
const deleteItem = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID"
            });
        }

        const item = await Item.findOneAndUpdate(
            {
                _id: req.params.id,
                ...activeFilter(),
                ...ownerFilter(req.user)
            },
            {
                $set: { status: "deleted" }
            },
            { new: true }
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found or access denied"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Item deleted successfully"
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET ARCHIVED ITEMS (STAFF ONLY)
const getArchivedItems = async (req, res) => {
    try {
        const items = await Item.find({
            status: "archived"
        })
            .populate("reportedBy", "name")
            .sort({ archivedAt: -1 });

        return res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem,
    getArchivedItems
};
