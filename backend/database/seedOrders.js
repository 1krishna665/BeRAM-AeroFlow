
const pool = require("../config/db");

const TARGET_ORDERS = 200;

const seedOrders = async () => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check existing order count.
    const countResult = await client.query(
      "SELECT COUNT(*) FROM orders"
    );

    const existingCount = Number(countResult.rows[0].count);

    if (existingCount >= TARGET_ORDERS) {
      console.log(`Already have ${existingCount} orders. No new orders added.`);
      await client.query("ROLLBACK");
      return;
    }

    const remaining = TARGET_ORDERS - existingCount;

    // Get available customers and stores.
    const customersResult = await client.query(
      "SELECT id FROM customers ORDER BY id"
    );

    const storesResult = await client.query(
      "SELECT id FROM stores ORDER BY id"
    );

    const customers = customersResult.rows;
    const stores = storesResult.rows;

    if (customers.length === 0 || stores.length === 0) {
      throw new Error("Customers or stores are missing. Seed them first.");
    }

    for (let i = 0; i < remaining; i++) {
      const customer = customers[i % customers.length];
      const store = stores[i % stores.length];

      const amount = (100 + Math.random() * 900).toFixed(2);

      await client.query(
        `INSERT INTO orders
          (customer_id, store_id, amount, status)
         VALUES ($1, $2, $3, 'placed')`,
        [customer.id, store.id, amount]
      );
    }

    await client.query("COMMIT");

    console.log(`${remaining} new orders created successfully.`);
    console.log(`Total orders: ${TARGET_ORDERS}`);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Order seeding failed:", error.message);
  } finally {
    client.release();
    await pool.end();
  }
};

seedOrders();
