
const express = require("express");

const {
    createClaim,
    getClaims,
    getClaimById,
    updateClaim,
    deleteClaim,
    verifyClaim
} = require("../controllers/claimController");

const {
    protect
} = require("../middleware/authMiddleware");

const {
    authorize
} = require("../middleware/roleMiddleware");

const validate = require("../middleware/validateMiddleware");

const {
    claimIdValidator,
    createClaimValidator,
    updateClaimValidator,
    verifyClaimValidator
} = require("../validators/claimValidator");

const router = express.Router();

// Authentication required
router.use(protect);

// Create claim
router.post(
    "/",
    createClaimValidator,
    validate,
    createClaim
);

// Get all claims
router.get("/", getClaims);

// Get single claim
router.get(
    "/:id",
    claimIdValidator,
    validate,
    getClaimById
);

// Update claim
router.patch(
    "/:id",
    updateClaimValidator,
    validate,
    updateClaim
);

// Withdraw claim
router.delete(
    "/:id",
    claimIdValidator,
    validate,
    deleteClaim
);

// Verify claim - Staff only
router.patch(
    "/:id/verify",
    authorize("staff"),
    verifyClaimValidator,
    validate,
    verifyClaim
);

module.exports = router;
