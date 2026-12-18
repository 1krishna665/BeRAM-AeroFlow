
const pool = require("../config/db");

// GET all riders with their latest locations
const getAllRiders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         u.id,
         u.name,
         u.email,
         u.is_available,
         rl.latitude,
         rl.longitude,
         rl.recorded_at
       FROM users u
       LEFT JOIN LATERAL (
         SELECT latitude, longitude, recorded_at
         FROM rider_locations
         WHERE rider_id = u.id
         ORDER BY recorded_at DESC
         LIMIT 1
       ) rl ON true
       WHERE u.role = 'rider'
       ORDER BY u.id ASC`
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      riders: result.rows
    });

  } catch (error) {
    console.error("Get riders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve riders"
    });
  }
};

// UPDATE rider availability
const updateRiderAvailability = async (req, res) => {
  try {
    const riderId = Number(req.params.id);
    const { is_available } = req.body;

    if (!Number.isInteger(riderId) || riderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid rider ID"
      });
    }

    if (typeof is_available !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_available must be true or false"
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET is_available = $1
       WHERE id = $2 AND role = 'rider'
       RETURNING id, name, email, is_available`,
      [is_available, riderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Rider not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Rider availability updated",
      rider: result.rows[0]
    });

  } catch (error) {
    console.error("Update rider error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update rider availability"
    });
  }
};

module.exports = {
  getAllRiders,
  updateRiderAvailability
};
