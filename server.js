require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Serve static files from project root
app.use(express.static(__dirname));

// ✅ Routes for frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html")); // main page
});

app.get("/view", (req, res) => {
  res.sendFile(path.join(__dirname, "view.html")); // view page
});

// ✅ MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

// Test DB connection on startup
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log("✅ Connected to MySQL Database");
    conn.release();
  } catch (err) {
    console.error("❌ MySQL connection error:", err);
  }
})();

// ✅ Save event
app.post("/event", async (req, res) => {
  const { ch_no, status } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO events (ch_no, status) VALUES (?, ?)",
      [ch_no, status]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("❌ Error inserting event:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ✅ Get all events
app.get("/events", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM events ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching events:", err);
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

// ✅ Run server on PORT (not 3306!)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
