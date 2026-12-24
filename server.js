
const express = require("express");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MySQL
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// Test database connection
async function testDatabase() {
    try {
        const connection = await db.getConnection();
        console.log("MySQL Database Connected!");
        connection.release();
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
}

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Get all services
app.get("/api/services", async (req, res) => {
    try {
        const [services] = await db.execute(
            "SELECT * FROM services ORDER BY id"
        );

        res.json(services);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load services"
        });
    }
});

// Create a new booking
app.post("/api/bookings", async (req, res) => {
    try {
        const {
            customer_name,
            phone,
            email,
            vehicle_model,
            registration_number,
            service_id,
            booking_date,
            booking_time,
            message
        } = req.body;

        // Validate required fields
        if (
            !customer_name ||
            !phone ||
            !vehicle_model ||
            !registration_number ||
            !service_id ||
            !booking_date ||
            !booking_time
        ) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        // Validate service
        const [services] = await db.execute(
            "SELECT id FROM services WHERE id = ?",
            [service_id]
        );

        if (services.length === 0) {
            return res.status(400).json({
                message: "Invalid service selected."
            });
        }

        // Insert booking
        const sql = `
            INSERT INTO bookings
            (
                customer_name,
                phone,
                email,
                vehicle_model,
                registration_number,
                service_id,
                booking_date,
                booking_time,
                message
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            customer_name,
            phone,
            email || null,
            vehicle_model,
            registration_number,
            service_id,
            booking_date,
            booking_time,
            message || null
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Your booking was submitted successfully!",
            booking_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Booking failed. Please try again."
        });
    }
});

// Get all bookings (basic admin API)
app.get("/api/bookings", async (req, res) => {
    try {
        const sql = `
            SELECT
                b.*,
                s.service_name
            FROM bookings b
            JOIN services s ON b.service_id = s.id
            ORDER BY b.created_at DESC
        `;

        const [bookings] = await db.execute(sql);

        res.json(bookings);

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve bookings"
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

async function startServer() {
    await testDatabase();

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

startServer();
