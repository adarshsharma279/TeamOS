
const { GoogleGenAI } = require("@google/genai");
const Project = require("../models/Project");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const generateTaskBreakdown = async (req, res) => {
  try {
    const { projectId } = req.body;

    if (!projectId) {
      return res.status(400).json({
        message: "Please select a project"
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      owner: req.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (!project.description || !project.description.trim()) {
      return res.status(400).json({
        message: "Add a project description before generating tasks"
      });
    }

    const prompt = `
Break down this software project into 5 to 8 practical development tasks.

Project: ${project.name}
Description: ${project.description}

Technology stack:
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT and bcryptjs
- AI integration: Gemini API

Current implementation status:
- User registration and login with JWT and bcryptjs
- MongoDB connection using Mongoose
- Project and task models
- Protected project and task CRUD APIs
- Project-based task assignment and filtering
- Dashboard with project and task statistics
- Gemini-powered task breakdown
- Saving selected AI-generated tasks to projects

Important rules:
- Use only the technologies listed above.
- Do not suggest rebuilding completed features.
- Focus on meaningful next-stage improvements.
- Suggest features that are not already implemented.
- Do not suggest TypeScript, SQL databases, or unrelated frameworks.

Return only valid JSON in this format:
{
  "tasks": [
    {
      "title": "Task title",
      "description": "Short explanation"
    }
  ]
}

Keep tasks specific, realistic, and ordered by implementation sequence.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt
    });

    const result = response.text.trim();
    const cleanedResult = result
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/, "")
      .replace(/\s*```$/, "");

    const parsedResult = JSON.parse(cleanedResult);

    if (!Array.isArray(parsedResult.tasks)) {
      throw new Error("Invalid AI response format");
    }

    res.json({
      status: "success",
      projectId: project._id,
      tasks: parsedResult.tasks
    });
  } catch (error) {
    console.error("AI Task Breakdown Error:", error.message);

    res.status(500).json({
      message: "Unable to generate task suggestions"
    });
  }
};

module.exports = { generateTaskBreakdown };
