
const express = require("express");
const cors = require("cors");
const path = require("path");
const aiRoutes = require("./routes/aiRoutes");

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

const projectRoutes = require("./routes/projectRoutes");


const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/ai", aiRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/projects", projectRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "TeamOS API is running"
  });
});

app.use(express.static(path.join(__dirname, "../client")));

module.exports = app;
