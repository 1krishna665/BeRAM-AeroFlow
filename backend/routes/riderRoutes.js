
const express = require("express");
const router = express.Router();

const {
  getAllRiders,
  getMyOrders,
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

// Rider can view their own assigned orders
router.get(
  "/my-orders",
  authenticateToken,
  authorizeRoles("rider"),
  getMyOrders
);

router.patch(
  "/:id/availability",
  authenticateToken,
  authorizeRoles("admin"),
  updateRiderAvailability
);

module.exports = router;
