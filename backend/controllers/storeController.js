
const pool = require("../config/db");

// GET all stores
const getAllStores = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, address, latitude, longitude, created_at
             FROM stores
             ORDER BY id ASC`
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            stores: result.rows
        });

    } catch (error) {
        console.error("Get stores error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve stores"
        });
    }
};

// CREATE a new store
const createStore = async (req, res) => {
    try {
        const { name, address, latitude, longitude } = req.body;

        if (!name || !address || latitude === undefined || longitude === undefined) {
            return res.status(400).json({
                success: false,
                message: "Name, address, latitude and longitude are required"
            });
        }

        const lat = Number(latitude);
        const lng = Number(longitude);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 || lat > 90 ||
            lng < -180 || lng > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid latitude or longitude"
            });
        }

        const result = await pool.query(
            `INSERT INTO stores (name, address, latitude, longitude)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, address, latitude, longitude, created_at`,
            [name.trim(), address.trim(), lat, lng]
        );

        return res.status(201).json({
            success: true,
            message: "Store created successfully",
            store: result.rows[0]
        });

    } catch (error) {
        console.error("Create store error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to create store"
        });
    }
};

module.exports = {
    getAllStores,
    createStore
};
