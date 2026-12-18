
const express = require("express");
const router = express.Router();

const {
    getAllStores,
    createStore
} = require("../controllers/storeController");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Only Admin can view all stores
router.get(
    "/",
    authenticateToken,
    authorizeRoles("admin"),
    getAllStores
);

// Only Admin can create a store
router.post(
    "/",
    authenticateToken,
    authorizeRoles("admin"),
    createStore
);

module.exports = router;
