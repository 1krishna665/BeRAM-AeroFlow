
const express = require("express");
const router = express.Router();

const { login } = require("../controllers/authController");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Public API: Login
router.post("/login", login);

// Protected API: Get logged-in user's details
router.get("/me", authenticateToken, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Authentication successful",
        user: req.user
    });
});

// Admin-only test API
router.get(
    "/admin-test",
    authenticateToken,
    authorizeRoles("admin"),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Welcome Admin! You have admin access."
        });
    }
);

// Rider-only test API
router.get(
    "/rider-test",
    authenticateToken,
    authorizeRoles("rider"),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Welcome Rider! You have rider access."
        });
    }
);

module.exports = router;
