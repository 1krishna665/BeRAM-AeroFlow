
const pool = require("../config/db");

const riderLocations = [
  { email: "rider01@beram.com", latitude: 21.1458, longitude: 79.0882 },
  { email: "rider02@beram.com", latitude: 21.1530, longitude: 79.0900 },
  { email: "rider03@beram.com", latitude: 21.1350, longitude: 79.0800 },
  { email: "rider04@beram.com", latitude: 21.1600, longitude: 79.1000 },
  { email: "rider05@beram.com", latitude: 21.1250, longitude: 79.0950 },
  { email: "rider06@beram.com", latitude: 21.1500, longitude: 79.0700 },
  { email: "rider07@beram.com", latitude: 21.1700, longitude: 79.0850 },
  { email: "rider08@beram.com", latitude: 21.1200, longitude: 79.0750 },
  { email: "rider09@beram.com", latitude: 21.1400, longitude: 79.1100 },
  { email: "rider10@beram.com", latitude: 21.1650, longitude: 79.0650 }
];

const seedRiderLocations = async () => {
  try {
    for (const location of riderLocations) {
      const rider = await pool.query(
        "SELECT id FROM users WHERE email = $1 AND role = 'rider'",
        [location.email]
      );

      if (rider.rows.length === 0) {
        console.log(`Rider not found: ${location.email}`);
        continue;
      }

      const riderId = rider.rows[0].id;

      // Update the latest location if one exists.
      const existing = await pool.query(
        `UPDATE rider_locations
         SET latitude = $1, longitude = $2,
             recorded_at = CURRENT_TIMESTAMP
         WHERE id = (
           SELECT id FROM rider_locations
           WHERE rider_id = $3
           ORDER BY recorded_at DESC NULLS LAST, id DESC
           LIMIT 1
         )
         RETURNING id`,
        [location.latitude, location.longitude, riderId]
      );

      // Otherwise, insert the initial location.
      if (existing.rows.length === 0) {
        await pool.query(
          `INSERT INTO rider_locations
           (rider_id, latitude, longitude)
           VALUES ($1, $2, $3)`,
          [riderId, location.latitude, location.longitude]
        );
      }

      console.log(`Location saved for ${location.email}`);
    }

    console.log("Rider locations seeded successfully.");
  } catch (error) {
    console.error("Rider location seeding error:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seedRiderLocations();
