
const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema(
    {
        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Item",
            required: true
        },

        claimant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected",
                "withdrawn"
            ],
            default: "pending"
        },

        verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        verifiedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate claims by the same user
claimSchema.index(
    { item: 1, claimant: 1 },
    { unique: true }
);

// Allow only one approved claim per item
claimSchema.index(
    { item: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "approved"
        }
    }
);

module.exports = mongoose.model("Claim", claimSchema);
