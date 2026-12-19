
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),

    // Enable SSL for hosted PostgreSQL
    ssl: process.env.NODE_ENV === "production"
        ? { rejectUnauthorized: false }
        : false,
});

pool.on("connect", () => {
    console.log("Connected to PostgreSQL");
    pool.query("SELECT current_database(), current_schema(), to_regclass('public.orders')")
    .then(result => console.log("DATABASE CHECK:", result.rows[0]))
    .catch(err => console.error("DATABASE CHECK ERROR:", err));
});

pool.on("error", (err) => {
    console.error("Unexpected database error:", err);
});

module.exports = pool;
