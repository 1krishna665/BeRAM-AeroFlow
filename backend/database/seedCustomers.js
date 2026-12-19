
require("dotenv").config();

const pool = require("../config/db");

const customers = [
    ["Aarav Sharma", "9876500001", "Civil Lines, Nagpur", 21.1530, 79.0870],
    ["Priya Patil", "9876500002", "Dharampeth, Nagpur", 21.1430, 79.0820],
    ["Rahul Verma", "9876500003", "Sitabuldi, Nagpur", 21.1450, 79.0880],
    ["Sneha Joshi", "9876500004", "Sadar, Nagpur", 21.1570, 79.0800],
    ["Rohan Deshmukh", "9876500005", "Manish Nagar, Nagpur", 21.1050, 79.0610],
    ["Ananya Kulkarni", "9876500006", "Pratap Nagar, Nagpur", 21.1150, 79.0600],
    ["Kunal Pawar", "9876500007", "Trimurti Nagar, Nagpur", 21.1250, 79.0550],
    ["Isha Thakur", "9876500008", "Wardha Road, Nagpur", 21.1100, 79.0700],
    ["Aditya More", "9876500009", "Laxmi Nagar, Nagpur", 21.1300, 79.0750],
    ["Neha Shinde", "9876500010", "Ramdaspeth, Nagpur", 21.1420, 79.0800],
    ["Omkar Joshi", "9876500011", "Bajaj Nagar, Nagpur", 21.1320, 79.0600],
    ["Pooja Sharma", "9876500012", "Gokulpeth, Nagpur", 21.1500, 79.0750],
    ["Sahil Patil", "9876500013", "Khamla, Nagpur", 21.1100, 79.0850],
    ["Meera Verma", "9876500014", "Nandanvan, Nagpur", 21.1350, 79.1100],
    ["Arjun Deshmukh", "9876500015", "Mahal, Nagpur", 21.1500, 79.1000],
    ["Kavya Kulkarni", "9876500016", "Mankapur, Nagpur", 21.1800, 79.0800],
    ["Nikhil Pawar", "9876500017", "Besa, Nagpur", 21.0900, 79.0800],
    ["Riya Thakur", "9876500018", "Hingna Road, Nagpur", 21.1000, 79.0400],
    ["Yash More", "9876500019", "Wathoda, Nagpur", 21.1600, 79.1200],
    ["Tanvi Shinde", "9876500020", "Koradi Road, Nagpur", 21.1900, 79.0700]
];

const seedCustomers = async () => {
    try {
        for (const customer of customers) {
            await pool.query(
                `INSERT INTO customers
                 (name, phone, address, latitude, longitude)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT DO NOTHING`,
                customer
            );
        }

        const result = await pool.query(
            "SELECT COUNT(*)::int AS total FROM customers"
        );

        console.log("Customer seeding completed.");
        console.log("Total customers in database:", result.rows[0].total);

    } catch (error) {
        console.error("Customer seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

seedCustomers();
