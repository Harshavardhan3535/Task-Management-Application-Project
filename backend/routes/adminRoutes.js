const express = require("express");
const router = express.Router();
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");
const User = require("../models/User");
const Task = require("../models/Task");

// Get all users (Admin only)
router.get("/users", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const users = await User.find().select("-password");
    const usersWithCounts = await Promise.all(users.map(async (user) => {
      const taskCount = await Task.countDocuments({ assignedTo: user._id });
      const completedCount = await Task.countDocuments({ assignedTo: user._id, status: "completed" });
      return { ...user.toObject(), taskCount, completedCount };
    }));
    res.json(usersWithCounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user role (Admin only)
router.patch("/users/:id/role", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user (Admin only)
router.delete("/users/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Task.deleteMany({ assignedTo: req.params.id });
    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;