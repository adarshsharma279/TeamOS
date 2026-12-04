const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  addTaskComment,
  getTaskComments,
  getTaskActivity
} = require("../controllers/taskController");

router.use(protect);

router.post("/", createTask);
router.get("/", getTasks);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);

router.post("/:id/comments", addTaskComment);
router.get("/:id/comments", getTaskComments);
router.get("/:id/activity", getTaskActivity);

module.exports = router;