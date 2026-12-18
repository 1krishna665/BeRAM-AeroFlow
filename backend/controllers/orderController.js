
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
         o.amount,
         o.status,
         o.created_at
       FROM orders o
       JOIN customers c ON o.customer_id = c.id
       JOIN stores s ON o.store_id = s.id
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

    // Check whether customer exists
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

    // Check whether store exists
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
      [
        Number(customer_id),
        Number(store_id),
        Number(amount)
      ]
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

module.exports = {
  getAllOrders,
  createOrder
};
