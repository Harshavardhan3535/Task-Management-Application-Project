const Task = require("../models/Task");
const User = require("../models/User");

// @desc    Create new task
// @route   POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, assignedTo } = req.body;

    // 👇 Handle "All Users" assignment
    if (assignedTo === 'all') {
      const users = await User.find(); // Get all users
      const tasks = await Promise.all(users.map(user => 
        Task.create({
          title,
          description,
          status: status?.toLowerCase() || "todo",
          priority: priority?.toLowerCase() || "medium",
          dueDate,
          user: req.userId,
          assignedTo: user._id
        })
      ));
      return res.status(201).json(tasks);
    }

    // Single user assignment
    const task = await Task.create({
      title,
      description,
      status: status?.toLowerCase() || "todo",
      priority: priority?.toLowerCase() || "medium",
      dueDate,
      user: req.userId,
      assignedTo: assignedTo || req.userId
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all tasks
// @route   GET /api/tasks
exports.getTasks = async (req, res) => {
  try {
    const { status, priority, search, page, limit } = req.query;

    // Admin sees all tasks, user sees only their own
    const query = req.userRole === "admin" ? {} : { $or: [{ user: req.userId }, { assignedTo: req.userId }] };

    if (status) query.status = status;
    if (priority) query.priority = priority;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    // 👇 START FIX: Only paginate if explicitly requested
    let tasksQuery = Task.find(query)
      .populate("user", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    if (page && limit) {
      tasksQuery = tasksQuery
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));
    }

    const tasks = await tasksQuery;
    const total = await Task.countDocuments(query);

    res.status(200).json({
      total,
      page: page ? Number(page) : 1,
      pages: limit ? Math.ceil(total / Number(limit)) : 1,
      tasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task (Edit Modal)
// @route   PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    const updateData = { title, description, status, priority, dueDate };

    // Remove undefined fields
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    // Admin can update any task, user can only update their own
    const query = req.userRole === "admin" 
      ? { _id: req.params.id } 
      : { _id: req.params.id, user: req.userId };

    const task = await Task.findOneAndUpdate(
      query,
      updateData,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found or unauthorized" });
    }

    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update task status (Drag & Drop)
// @route   PATCH /api/tasks/:id/status
exports.updateTaskStatus = async (req, res) => {
  try {
    // Admin can move any task, user can only move their own
    const query = req.userRole === "admin" 
      ? { _id: req.params.id } 
      : { _id: req.params.id, user: req.userId };

    const task = await Task.findOneAndUpdate(
      query,
      { status: req.body.status },
      { new: true }
    );
    
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    // Admin can delete any task, user can only delete their own
    const query = req.userRole === "admin" 
      ? { _id: req.params.id } 
      : { _id: req.params.id, user: req.userId };

    const task = await Task.findOneAndDelete(query);

    if (!task) {
      return res.status(404).json({ message: "Task not found or unauthorized" });
    }

    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};