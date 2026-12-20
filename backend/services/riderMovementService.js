
const pool = require("../config/db");

const MOVEMENT_STEP_METERS = 10;
const ARRIVAL_DISTANCE_METERS = 10;
const PROCESS_INTERVAL = 1000;

const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371000;
  const toRad = value => value * Math.PI / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const moveTowards = (lat1, lng1, lat2, lng2, distance, step) => {
  const ratio = Math.min(step / distance, 1);

  return {
    latitude: lat1 + (lat2 - lat1) * ratio,
    longitude: lng1 + (lng2 - lng1) * ratio
  };
};

const updateOrderStatus = async (client, order, newStatus) => {
  await client.query(
    "UPDATE orders SET status = $1 WHERE id = $2",
    [newStatus, order.id]
  );

  await client.query(
    `INSERT INTO order_status_history
      (order_id, previous_status, new_status, changed_by)
     VALUES ($1, $2, $3, $4)`,
    [order.id, order.status, newStatus, order.rider_id]
  );
};

const processRiderMovement = async () => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Prevent simultaneous movement workers across instances.
    const lock = await client.query(
      "SELECT pg_try_advisory_xact_lock(741852963) AS locked"
    );

    if (!lock.rows[0].locked) {
      await client.query("ROLLBACK");
      return;
    }

    // Process only the oldest active delivery for each rider.
    const activeOrders = await client.query(`
      SELECT
        o.id,
        o.rider_id,
        o.status,
        s.latitude AS store_lat,
        s.longitude AS store_lng,
        c.latitude AS customer_lat,
        c.longitude AS customer_lng,
        loc.latitude AS rider_lat,
        loc.longitude AS rider_lng
      FROM orders o
      JOIN stores s ON s.id = o.store_id
      JOIN customers c ON c.id = o.customer_id
      JOIN LATERAL (
        SELECT latitude, longitude
        FROM rider_locations
        WHERE rider_id = o.rider_id
        ORDER BY id DESC
        LIMIT 1
      ) loc ON TRUE
      WHERE o.status IN ('rider_assigned', 'picked_up')
        AND NOT EXISTS (
          SELECT 1
          FROM orders earlier
          WHERE earlier.rider_id = o.rider_id
            AND earlier.status IN ('rider_assigned', 'picked_up')
            AND (
              earlier.created_at < o.created_at
              OR (
                earlier.created_at = o.created_at
                AND earlier.id < o.id
              )
            )
        )
      ORDER BY o.created_at ASC
      FOR UPDATE OF o SKIP LOCKED
    `);

    for (const order of activeOrders.rows) {
      const targetLat = Number(
        order.status === "rider_assigned"
          ? order.store_lat
          : order.customer_lat
      );

      const targetLng = Number(
        order.status === "rider_assigned"
          ? order.store_lng
          : order.customer_lng
      );

      const currentLat = Number(order.rider_lat);
      const currentLng = Number(order.rider_lng);

      if (
        ![
          targetLat,
          targetLng,
          currentLat,
          currentLng
        ].every(Number.isFinite)
      ) {
        continue;
      }

      const distance = calculateDistance(
        currentLat,
        currentLng,
        targetLat,
        targetLng
      );

      if (distance <= ARRIVAL_DISTANCE_METERS) {
        await client.query(
          `INSERT INTO rider_locations
            (rider_id, latitude, longitude)
           VALUES ($1, $2, $3)`,
          [order.rider_id, targetLat, targetLng]
        );

        if (order.status === "rider_assigned") {
          await updateOrderStatus(client, order, "picked_up");
        } else {
          await updateOrderStatus(client, order, "delivered");
        }

        console.log(
          `Order ${order.id}: ${order.status} -> destination reached`
        );

        continue;
      }

      const next = moveTowards(
        currentLat,
        currentLng,
        targetLat,
        targetLng,
        distance,
        MOVEMENT_STEP_METERS
      );

      await client.query(
        `INSERT INTO rider_locations
          (rider_id, latitude, longitude)
         VALUES ($1, $2, $3)`,
        [order.rider_id, next.latitude, next.longitude]
      );

      console.log(
        `Rider ${order.rider_id} moving for order ${order.id}:`,
        next.latitude,
        next.longitude
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Rider movement error:", error.message);
  } finally {
    client.release();
  }
};

const startRiderMovement = () => {
  console.log("Rider movement simulation started.");

  let processing = false;

  setInterval(async () => {
    if (processing) return;

    processing = true;

    try {
      await processRiderMovement();
    } finally {
      processing = false;
    }
  }, PROCESS_INTERVAL);
};

module.exports = { startRiderMovement };
