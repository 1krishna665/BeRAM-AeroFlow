
require("dotenv").config();

const pool = require("../config/db");

const stores = [
    {
        name: "BeRAM Store - Dharampeth",
        address: "Dharampeth, Nagpur, Maharashtra",
        latitude: 21.1438,
        longitude: 79.0822
    },
    {
        name: "BeRAM Store - Sitabuldi",
        address: "Sitabuldi, Nagpur, Maharashtra",
        latitude: 21.1458,
        longitude: 79.0882
    },
    {
        name: "BeRAM Store - Manish Nagar",
        address: "Manish Nagar, Nagpur, Maharashtra",
        latitude: 21.1050,
        longitude: 79.0610
    },
    {
        name: "BeRAM Store - Sadar",
        address: "Sadar, Nagpur, Maharashtra",
        latitude: 21.1570,
        longitude: 79.0800
    },
    {
        name: "BeRAM Store - Pratap Nagar",
        address: "Pratap Nagar, Nagpur, Maharashtra",
        latitude: 21.1150,
        longitude: 79.0600
    }
];

const seedStores = async () => {
    try {
        for (const store of stores) {
            const existing = await pool.query(
                "SELECT id FROM stores WHERE name = $1",
                [store.name]
            );

            if (existing.rows.length > 0) {
                await pool.query(
                    `UPDATE stores
                     SET address = $1, latitude = $2, longitude = $3
                     WHERE id = $4`,
                    [
                        store.address,
                        store.latitude,
                        store.longitude,
                        existing.rows[0].id
                    ]
                );

                console.log(`Updated: ${store.name}`);
            } else {
                await pool.query(
                    `INSERT INTO stores
                     (name, address, latitude, longitude)
                     VALUES ($1, $2, $3, $4)`,
                    [
                        store.name,
                        store.address,
                        store.latitude,
                        store.longitude
                    ]
                );

                console.log(`Created: ${store.name}`);
            }
        }

        console.log("Store seeding completed successfully.");

    } catch (error) {
        console.error("Store seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

seedStores();
