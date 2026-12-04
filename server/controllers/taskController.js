
const Task = require("../models/Task");
const Project = require("../models/Project");

const createTask = async (req, res) => {
  try {
    const { title, description, projectId } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }

    let project = null;

    if (projectId) {
      project = await Project.findOne({
        _id: projectId,
        owner: req.userId
      });

      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
    }

    const task = await Task.create({
      title: title.trim(),
      description,
      user: req.userId,
      project: project ? project._id : null,
      activity: [
        {
          action: "created",
          details: "Task created",
          user: req.userId
        }
      ]
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });
  } catch (error) {
    res.status(400).json({ message: "Unable to create task" });
  }
};

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.userId })
      .populate("project", "name")
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch tasks" });
  }
};


const updateTask = async (req, res) => {
  try {
    const updates = {};
    const { title, description, status, projectId } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Task title is required" });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;

    if (projectId !== undefined) {
      if (projectId === null || projectId === "") {
        updates.project = null;
      } else {
        const project = await Project.findOne({
          _id: projectId,
          owner: req.userId
        });

        if (!project) {
          return res.status(404).json({ message: "Project not found" });
        }

        updates.project = project._id;
      }
    }

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    Object.assign(task, updates);

    task.activity.push({
      action: status !== undefined ? "status_changed" : "task_updated",
      details: status !== undefined
        ? `Task status changed to ${status}`
        : "Task details updated",
      user: req.userId
    });

    await task.save();
    await task.populate("project", "name");

    res.json({
      message: "Task updated successfully",
      task
    });
  } catch (error) {
    console.error("Task Update Error:", error.message);
    res.status(400).json({ message: "Unable to update task" });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Unable to delete task" });
  }
};

const addTaskComment = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    task.comments.push({
      message: message.trim(),
      author: req.userId
    });

    task.activity.push({
      action: "comment_added",
      details: "Added a comment",
      user: req.userId
    });

    await task.save();
    await task.populate("comments.author", "name");

    res.status(201).json({
      message: "Comment added successfully",
      comment: task.comments[task.comments.length - 1]
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to add comment" });
  }
};

const getTaskComments = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.userId
    }).populate("comments.author", "name");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task.comments);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch comments" });
  }
};

const getTaskActivity = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.userId
    }).populate("activity.user", "name");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task.activity);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch activity" });
  }
};


module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  addTaskComment,
  getTaskComments,
  getTaskActivity
};
