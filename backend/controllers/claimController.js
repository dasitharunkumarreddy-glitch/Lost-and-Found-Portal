
const mongoose = require("mongoose");
const Claim = require("../models/Claim");
const Item = require("../models/Item");

const {
    getArchiveCutoff
} = require("../utils/itemAge");

const validId = (id) =>
    typeof id === "string" &&
    /^[a-fA-F0-9]{24}$/.test(id);

// Create custom error
const fail = (status, message) => {
    const error = new Error(message);
    error.status = status;
    throw error;
};

// Handle errors
const handleError = (res, error) => {
    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate claim or item already claimed"
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.status) {
        return res.status(error.status).json({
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

// Claim visibility permissions
const visibilityFilter = (user) => {
    return user.role === "staff"
        ? {}
        : { claimant: user._id };
};


// 1. CREATE CLAIM
const createClaim = async (req, res) => {
    try {
        const { itemId, description } = req.body || {};

        if (!validId(itemId)) {
            fail(400, "Invalid item ID");
        }

        if (
            typeof description !== "string" ||
            !description.trim()
        ) {
            fail(400, "Claim description is required");
        }

        const claim = await mongoose.connection.transaction(
            async (session) => {

                const item = await Item.findOneAndUpdate(
                    {
                        _id: itemId,
                        type: "found",
                        status: "active",
                        createdAt: {
                            $gt: getArchiveCutoff()
                        },
                        reportedBy: {
                            $ne: req.user._id
                        }
                    },
                    {
                        $inc: { __v: 1 }
                    },
                    {
                        session,
                        new: true
                    }
                );

                if (!item) {
                    fail(
                        409,
                        "Item unavailable or cannot be claimed"
                    );
                }

                const existingClaim = await Claim.findOne({
                    item: itemId,
                    claimant: req.user._id
                }).session(session);

                if (existingClaim) {
                    fail(409, "You already claimed this item");
                }

                const [newClaim] = await Claim.create(
                    [{
                        item: itemId,
                        claimant: req.user._id,
                        description,
                        status: "pending"
                    }],
                    { session }
                );

                return newClaim;
            }
        );

        return res.status(201).json({
            success: true,
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// 2. GET ALL CLAIMS
const getClaims = async (req, res) => {
    try {
        const claims = await Claim.find(
            visibilityFilter(req.user)
        )
            .populate("item", "title type status location")
            .populate("claimant", "name")
            .populate("verifiedBy", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: claims.length,
            claims
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// 3. GET SINGLE CLAIM
const getClaimById = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            fail(400, "Invalid claim ID");
        }

        const claim = await Claim.findOne({
            _id: req.params.id,
            ...visibilityFilter(req.user)
        })
            .populate("item", "title type status location")
            .populate("claimant", "name")
            .populate("verifiedBy", "name");

        if (!claim) {
            fail(404, "Claim not found");
        }

        return res.status(200).json({
            success: true,
            claim
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// 4. UPDATE CLAIM
const updateClaim = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            fail(400, "Invalid claim ID");
        }

        const body = req.body || {};

        if (
            Object.keys(body).length !== 1 ||
            typeof body.description !== "string" ||
            !body.description.trim()
        ) {
            fail(400, "Only description can be updated");
        }

        const claim = await Claim.findOneAndUpdate(
            {
                _id: req.params.id,
                claimant: req.user._id,
                status: "pending"
            },
            {
                $set: {
                    description: body.description
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!claim) {
            fail(404, "Editable claim not found");
        }

        return res.status(200).json({
            success: true,
            message: "Claim updated successfully",
            claim
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// 5. DELETE / WITHDRAW CLAIM
const deleteClaim = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            fail(400, "Invalid claim ID");
        }

        const claim = await Claim.findOneAndUpdate(
            {
                _id: req.params.id,
                claimant: req.user._id,
                status: "pending"
            },
            {
                $set: {
                    status: "withdrawn"
                }
            },
            {
                new: true
            }
        );

        if (!claim) {
            fail(404, "Withdrawable claim not found");
        }

        return res.status(200).json({
            success: true,
            message: "Claim withdrawn successfully",
            claim
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// 6. VERIFY CLAIM (STAFF ONLY)
const verifyClaim = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            fail(400, "Invalid claim ID");
        }

        const { status } = req.body || {};

        if (!["approved", "rejected"].includes(status)) {
            fail(400, "Status must be approved or rejected");
        }

        const verifiedClaim =
            await mongoose.connection.transaction(
                async (session) => {

                    const claim = await Claim.findById(
                        req.params.id
                    ).session(session);

                    if (!claim) {
                        fail(404, "Claim not found");
                    }

                    if (claim.status !== "pending") {
                        fail(409, "Claim is no longer pending");
                    }

                    // DATA RULE
                    if (status === "approved") {

                        const item = await Item.findOneAndUpdate(
                            {
                                _id: claim.item,
                                type: "found",
                                status: "active",
                                createdAt: {
                                    $gt: getArchiveCutoff()
                                }
                            },
                            {
                                $set: {
                                    status: "claimed"
                                }
                            },
                            {
                                new: true,
                                session
                            }
                        );

                        if (!item) {
                            fail(
                                409,
                                "Item already claimed or unavailable"
                            );
                        }
                    }

                    const verifiedAt = new Date();

                    const updatedClaim =
                        await Claim.findOneAndUpdate(
                            {
                                _id: claim._id,
                                status: "pending"
                            },
                            {
                                $set: {
                                    status,
                                    verifiedBy: req.user._id,
                                    verifiedAt
                                }
                            },
                            {
                                new: true,
                                session,
                                runValidators: true
                            }
                        );

                    if (!updatedClaim) {
                        fail(409, "Claim is no longer pending");
                    }

                    // Reject competing claims after approval
                    if (status === "approved") {

                        await Claim.updateMany(
                            {
                                item: claim.item,
                                _id: { $ne: claim._id },
                                status: "pending"
                            },
                            {
                                $set: {
                                    status: "rejected",
                                    verifiedBy: req.user._id,
                                    verifiedAt
                                }
                            },
                            { session }
                        );
                    }

                    return updatedClaim;
                }
            );

        return res.status(200).json({
            success: true,
            message: `Claim ${status} successfully`,
            claim: verifiedClaim
        });

    } catch (error) {
        return handleError(res, error);
    }
};


module.exports = {
    createClaim,
    getClaims,
    getClaimById,
    updateClaim,
    deleteClaim,
    verifyClaim
};
