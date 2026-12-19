
const pool = require("../config/db");

// GET all orders
const getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         o.id,
         o.customer_id,
         c.name AS customer_name,
         o.store_id,
         s.name AS store_name,
         o.rider_id,
         r.name AS rider_name,
         o.amount,
         o.status,
         o.created_at
       FROM orders o
       JOIN customers c ON o.customer_id = c.id
       JOIN stores s ON o.store_id = s.id
       LEFT JOIN users r ON o.rider_id = r.id
       ORDER BY o.id DESC`
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      orders: result.rows
    });
  } catch (error) {
    console.error("Get orders error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve orders"
    });
  }
};

// CREATE a new order
const createOrder = async (req, res) => {
  try {
    const { customer_id, store_id, amount } = req.body;

    if (
      !Number.isInteger(Number(customer_id)) ||
      Number(customer_id) <= 0 ||
      !Number.isInteger(Number(store_id)) ||
      Number(store_id) <= 0 ||
      amount === undefined ||
      amount === null ||
      amount === "" ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid customer_id, store_id and positive amount are required"
      });
    }

    const customer = await pool.query(
      "SELECT id FROM customers WHERE id = $1",
      [Number(customer_id)]
    );

    if (customer.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const store = await pool.query(
      "SELECT id FROM stores WHERE id = $1",
      [Number(store_id)]
    );

    if (store.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Store not found"
      });
    }

    const result = await pool.query(
      `INSERT INTO orders (customer_id, store_id, amount, status)
       VALUES ($1, $2, $3, 'placed')
       RETURNING *`,
      [Number(customer_id), Number(store_id), Number(amount)]
    );

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: result.rows[0]
    });
  } catch (error) {
    console.error("Create order error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create order"
    });
  }
};

// ACCEPT order and automatically assign nearest available rider
const acceptOrder = async (req, res) => {
  const client = await pool.connect();

  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    await client.query("BEGIN");

    // Lock the order to prevent simultaneous acceptance
    const orderResult = await client.query(
      `SELECT
         o.id,
         o.status,
         o.store_id,
         s.latitude,
         s.longitude
       FROM orders o
       JOIN stores s ON s.id = o.store_id
       WHERE o.id = $1
       FOR UPDATE OF o`,
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    const order = orderResult.rows[0];

    if (order.status !== "placed") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Only placed orders can be accepted"
      });
    }

    // Find the nearest available rider with fewer than 2 active orders.
    // Lock the selected rider to prevent concurrent over-assignment.
    const riderResult = await client.query(
      `SELECT
         u.id,
         u.name,
         loc.latitude,
         loc.longitude,
         (
           6371 * 2 * ASIN(SQRT(LEAST(1,
             POWER(SIN(RADIANS(loc.latitude - $1) / 2), 2) +
             COS(RADIANS($1)) * COS(RADIANS(loc.latitude)) *
             POWER(SIN(RADIANS(loc.longitude - $2) / 2), 2)
           )))
         ) AS distance_km
       FROM users u
       JOIN LATERAL (
         SELECT latitude, longitude
         FROM rider_locations
         WHERE rider_id = u.id
         ORDER BY recorded_at DESC NULLS LAST, id DESC
         LIMIT 1
       ) loc ON TRUE
       WHERE u.role = 'rider'
         AND u.is_available = TRUE
         AND (
           SELECT COUNT(*)
           FROM orders active_order
           WHERE active_order.rider_id = u.id
             AND active_order.status IN ('accepted', 'rider_assigned', 'picked_up')
         ) < 2
       ORDER BY distance_km ASC
       LIMIT 1
       FOR UPDATE OF u SKIP LOCKED`,
      [order.latitude, order.longitude]
    );

    if (riderResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "No available rider found. Please try again later."
      });
    }

    const rider = riderResult.rows[0];

    // Record the accepted status in order history
    await client.query(
      `INSERT INTO order_status_history
         (order_id, previous_status, new_status, changed_by)
       VALUES ($1, 'placed', 'accepted', $2)`,
      [orderId, req.user.userId]
    );

    // Record the automatic rider assignment
    await client.query(
      `INSERT INTO order_status_history
         (order_id, previous_status, new_status, changed_by)
       VALUES ($1, 'accepted', 'rider_assigned', $2)`,
      [orderId, req.user.userId]
    );

    // Save the assigned rider and final status
    await client.query(
      `UPDATE orders
       SET rider_id = $1, status = 'rider_assigned'
       WHERE id = $2`,
      [rider.id, orderId]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Order accepted and nearest rider assigned successfully",
      assignment: {
        order_id: orderId,
        rider_id: rider.id,
        rider_name: rider.name,
        distance_km: Number(rider.distance_km.toFixed(2)),
        status: "rider_assigned"
      }
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Accept order error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to accept and assign order"
    });
  } finally {
    client.release();
  }
};

module.exports = {
  getAllOrders,
  createOrder,
  acceptOrder
};
