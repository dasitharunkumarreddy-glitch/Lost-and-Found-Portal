
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        type: {
            type: String,
            enum: ["lost", "found"],
            required: true
        },

        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50
        },

        location: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        status: {
            type: String,
            enum: [
                "active",
                "claimed",
                "archived",
                "deleted"
            ],
            default: "active"
        },

        reportedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        archivedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

itemSchema.index({ status: 1, createdAt: 1 });

module.exports = mongoose.model("Item", itemSchema);
