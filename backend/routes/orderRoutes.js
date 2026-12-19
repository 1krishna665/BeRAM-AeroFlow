
const express = require("express");
const router = express.Router();

const {
  getAllOrders,
  createOrder,
  acceptOrder
} = require("../controllers/orderController");

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Admin-only routes
router.get("/", authenticateToken, authorizeRoles("admin"), getAllOrders);
router.post("/", authenticateToken, authorizeRoles("admin"), createOrder);
router.patch("/:id/accept", authenticateToken, authorizeRoles("admin"), acceptOrder);

module.exports = router;
