
const express = require("express");
const router = express.Router();

const {
  getAllRiders,
  updateRiderAvailability
} = require("../controllers/riderController");

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Admin-only routes
router.get(
  "/",
  authenticateToken,
  authorizeRoles("admin"),
  getAllRiders
);

router.patch(
  "/:id/availability",
  authenticateToken,
  authorizeRoles("admin"),
  updateRiderAvailability
);

module.exports = router;
