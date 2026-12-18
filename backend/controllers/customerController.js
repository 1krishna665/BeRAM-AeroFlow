
const pool = require("../config/db");

// GET all customers
const getAllCustomers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, phone, address, latitude, longitude, created_at
       FROM customers
       ORDER BY id ASC`
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      customers: result.rows
    });
  } catch (error) {
    console.error("Get customers error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve customers"
    });
  }
};

// CREATE a new customer
const createCustomer = async (req, res) => {
  try {
    const { name, phone, address, latitude, longitude } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" || !name.trim() ||
      typeof phone !== "string" || !phone.trim() ||
      typeof address !== "string" || !address.trim() ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, phone, address, latitude and longitude are required"
      });
    }

    // Validate coordinates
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
      `INSERT INTO customers
       (name, phone, address, latitude, longitude)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, phone, address, latitude, longitude, created_at`,
      [name.trim(), phone.trim(), address.trim(), lat, lng]
    );

    return res.status(201).json({
      success: true,
      message: "Customer created successfully",
      customer: result.rows[0]
    });

  } catch (error) {
    console.error("Create customer error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create customer"
    });
  }
};

module.exports = {
  getAllCustomers,
  createCustomer
};
