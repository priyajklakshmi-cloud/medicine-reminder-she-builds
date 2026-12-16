
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const morgan = require("morgan");

dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const medicineRoutes = require("./routes/medicineRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Database connection
connectDB();

// Home route
app.get("/", (req, res) => {
    res.send("Medicine Reminder API is Running!");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
