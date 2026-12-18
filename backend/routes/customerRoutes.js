
const express = require("express");
const router = express.Router();

const {
  getAllCustomers,
  createCustomer
} = require("../controllers/customerController");

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Admin-only routes
router.get("/", authenticateToken, authorizeRoles("admin"), getAllCustomers);
router.post("/", authenticateToken, authorizeRoles("admin"), createCustomer);

module.exports = router;
