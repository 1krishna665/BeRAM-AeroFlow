
require("dotenv").config();

const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const seedUsers = async () => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Demo Admin account
        const adminPassword = await bcrypt.hash("Admin@123", 10);

        await client.query(
            `INSERT INTO users (name, email, password_hash, role, is_available)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (email)
             DO UPDATE SET
                name = EXCLUDED.name,
                password_hash = EXCLUDED.password_hash,
                role = EXCLUDED.role,
                is_available = EXCLUDED.is_available`,
            [
                "BeRAM Admin",
                "admin@beram.com",
                adminPassword,
                "admin",
                true
            ]
        );

        console.log("Admin account created/updated.");

        // Different names for 10 demo riders
        const riders = [
            "Amit Patil",
            "Rahul Sharma",
            "Sagar Deshmukh",
            "Akash Verma",
            "Rohit Joshi",
            "Kunal Thakur",
            "Aditya Kulkarni",
            "Nikhil Pawar",
            "Omkar Shinde",
            "Pranav More"
        ];

        const riderPassword = await bcrypt.hash("Rider@123", 10);

        for (let i = 0; i < riders.length; i++) {
            const number = String(i + 1).padStart(2, "0");

            await client.query(
                `INSERT INTO users (name, email, password_hash, role, is_available)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (email)
                 DO UPDATE SET
                    name = EXCLUDED.name,
                    password_hash = EXCLUDED.password_hash,
                    role = EXCLUDED.role,
                    is_available = EXCLUDED.is_available`,
                [
                    riders[i],
                    `rider${number}@beram.com`,
                    riderPassword,
                    "rider",
                    true
                ]
            );
        }

        await client.query("COMMIT");

        console.log("10 Rider accounts created/updated.");
        console.log("User seeding completed successfully.");

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("User seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        client.release();
        await pool.end();
    }
};

seedUsers();
