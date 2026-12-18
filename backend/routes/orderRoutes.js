
const express = require("express");
const router = express.Router();

const {
  getAllOrders,
  createOrder
} = require("../controllers/orderController");

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Admin-only routes
router.get("/", authenticateToken, authorizeRoles("admin"), getAllOrders);
router.post("/", authenticateToken, authorizeRoles("admin"), createOrder);

module.exports = router;
