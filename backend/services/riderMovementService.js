
const pool = require("../config/db");

const MOVEMENT_STEP = 0.00005; // Approx. 5.5 metres per update
const ARRIVAL_DISTANCE = 0.00006;

const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const earthRadius = 6371000;
  const toRadians = value => (value * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) ** 2;

  return 2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const moveTowards = (current, destination, step) => {
  const difference = destination - current;

  if (Math.abs(difference) <= step) {
    return destination;
  }

  return current + Math.sign(difference) * step;
};

const updateOrderStatus = async (client, order, newStatus) => {
  await client.query(
    `UPDATE orders SET status = $1 WHERE id = $2`,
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

    // One active delivery at a time per rider.
    // A second assigned order waits until the first is delivered.
    const activeOrders = await client.query(
      `SELECT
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
         ORDER BY recorded_at DESC NULLS LAST, id DESC
         LIMIT 1
       ) loc ON TRUE
       WHERE o.status IN ('rider_assigned', 'picked_up')
       ORDER BY o.created_at ASC
       FOR UPDATE OF o SKIP LOCKED`
    );

    const processedRiders = new Set();

    for (const order of activeOrders.rows) {
      if (processedRiders.has(order.rider_id)) continue;

      processedRiders.add(order.rider_id);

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
        !Number.isFinite(targetLat) ||
        !Number.isFinite(targetLng) ||
        !Number.isFinite(currentLat) ||
        !Number.isFinite(currentLng)
      ) {
        continue;
      }

      const distance = calculateDistance(
        currentLat,
        currentLng,
        targetLat,
        targetLng
      );

      if (distance <= ARRIVAL_DISTANCE * 111000) {
        // Rider has reached the current destination.
        await client.query(
          `INSERT INTO rider_locations
             (rider_id, latitude, longitude)
           VALUES ($1, $2, $3)`,
          [order.rider_id, targetLat, targetLng]
        );

        if (order.status === "rider_assigned") {
          await updateOrderStatus(client, order, "picked_up");
          order.status = "picked_up";
        } else {
          await updateOrderStatus(client, order, "delivered");
        }

        continue;
      }

      // Move the rider a small step towards the destination.
      const nextLat = moveTowards(
        currentLat,
        targetLat,
        MOVEMENT_STEP
      );

      const nextLng = moveTowards(
        currentLng,
        targetLng,
        MOVEMENT_STEP
      );

      await client.query(
        `INSERT INTO rider_locations
           (rider_id, latitude, longitude)
         VALUES ($1, $2, $3)`,
        [order.rider_id, nextLat, nextLng]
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

  setInterval(processRiderMovement, 1000);
};

module.exports = { startRiderMovement };
