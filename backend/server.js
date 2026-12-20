
const storeRoutes = require("./routes/storeRoutes");
const authRoutes = require("./routes/authRoutes");
const customerRoutes = require("./routes/customerRoutes");
const orderRoutes = require("./routes/orderRoutes");
const riderRoutes = require("./routes/riderRoutes");

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");
const { startRiderMovement } = require("./services/riderMovementService");

const app = express();

app.set("etag", false);

app.use((req, res, next) => {
    res.setHeader(
        "Cache-Control",
        "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    next();
});

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// Store routes
app.use("/api/stores", storeRoutes);

// Customer routes
app.use("/api/customers", customerRoutes);

// Order routes
app.use("/api/orders", orderRoutes);

// Rider routes
app.use("/api/riders", riderRoutes);

// Welcome route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to BeRAM AeroFlow API",
        status: "Running"
    });
});

// Database health check
app.get("/api/health", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS server_time, current_database() AS database_name"
        );

        res.status(200).json({
            success: true,
            message: "Backend and database are connected",
            database: result.rows[0].database_name,
            serverTime: result.rows[0].server_time
        });

    } catch (error) {
        console.error("Database health check failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`BeRAM AeroFlow server running on port ${PORT}`);

    // Start server-side rider movement simulation
    startRiderMovement();
});
