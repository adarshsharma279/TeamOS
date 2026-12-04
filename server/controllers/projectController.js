const Project = require("../models/Project");

const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      owner: req.userId
    });

    res.status(201).json({
      message: "Project created successfully",
      project
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to create project" });
  }
};

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.userId })
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch projects" });
  }
};

const updateProject = async (req, res) => {
  try {
    const { name, description, status } = req.body;

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      { name, description, status },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json({
      message: "Project updated successfully",
      project
    });
  } catch (error) {
    res.status(400).json({ message: "Unable to update project" });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.userId
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Unable to delete project" });
  }
};

module.exports = {
  createProject,
  getProjects,
  updateProject,
  deleteProject
};