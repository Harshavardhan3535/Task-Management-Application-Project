const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors({
  origin: ['https://task-management-application-project-tawny.vercel.app', 'http://localhost:4200'],
  credentials: true
}));
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Task Management Backend is running");
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

// Routes
const taskRoutes = require("./routes/taskRoutes");
app.use("/api/tasks", taskRoutes);

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const adminRoutes = require("./routes/adminRoutes"); // 👈 Moved ABOVE app.listen
app.use("/api/admin", adminRoutes);

const axios = require('axios');
// 👇 Existing weather route (by city)
app.get('/api/weather', async (req, res) => {
  try {
    const city = req.query.city || 'Hyderabad';
    const apiKey = 'd6b635523cffb8cb00158d8b4dbac0c0';
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const response = await axios.get(url);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch weather', error: error.message });
  }
});

// 👇 NEW: Weather by coordinates (for geolocation)
app.get('/api/weather/coords', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    const apiKey = 'd6b635523cffb8cb00158d8b4dbac0c0';
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const response = await axios.get(url);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch weather', error: error.message });
  }
});

// 👇 NEW: 5-day forecast
app.get('/api/forecast', async (req, res) => {
  try {
    const city = req.query.city || 'Hyderabad';
    const apiKey = 'd6b635523cffb8cb00158d8b4dbac0c0';
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric&cnt=5`;
    const response = await axios.get(url);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch forecast', error: error.message });
  }
});

// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});