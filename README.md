# TeamOS — AI-Powered Team Workspace

TeamOS is a full-stack team workspace designed to help users organise projects, manage tasks, track progress, and generate AI-assisted task plans.

The application combines project management tools with an AI task planner to make work easier to organise and monitor.

## Features

- **User Authentication:** Register and log in securely using password hashing and JWT authentication.
- **Project Management:** Create, view, update, and delete projects.
- **Task Management:** Create, assign, update, and delete tasks.
- **Kanban Board:** Organise tasks into To Do, In Progress, and Completed columns.
- **Drag and Drop:** Change task status by moving cards between columns.
- **Task Comments:** Add comments to individual tasks.
- **Activity Tracking:** View task-related activity, including status changes and comments.
- **Search and Filters:** Search tasks and filter them by status or project.
- **Analytics Dashboard:** View task statistics, project-wise task distribution, and completion progress.
- **AI Task Planner:** Generate task breakdown suggestions using the Gemini API and save selected suggestions to a project.

## Tech Stack

**Frontend**
- HTML
- CSS
- JavaScript
- Chart.js

**Backend**
- Node.js
- Express.js
- REST APIs

**Database**
- MongoDB
- Mongoose

**Authentication and AI**
- JSON Web Tokens (JWT)
- bcryptjs
- Google Gemini API

## Project Structure

```text
TeamOS/
├── client/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   └── dashboard.js
│   ├── index.html
│   ├── login.html
│   └── register.html
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   └── server.js
├── .env
├── .gitignore
├── package.json
└── package-lock.json
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd TeamOS
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder values with your own credentials.

### 4. Start the development server

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5001
```

## AI Task Planner

TeamOS uses the Google Gemini API to generate structured task suggestions from a project's description.

Users can review the generated suggestions, select the tasks they want, and save them to their project.

An active Gemini API key is required to use this feature.

## Security

- Passwords are hashed before storage.
- Protected API routes use JWT authentication.
- Environment variables are excluded from Git using `.gitignore`.
- API credentials and database connection strings should never be committed to the repository.

## Current Scope

TeamOS is an evolving project. The current version focuses on project and task management, activity tracking, analytics, and AI-assisted planning.

Features such as real-time team collaboration, meeting transcription, and external service integrations are not part of the current implementation.

## Author

**Adarsh Kumar Sharma**

Full Stack Web Developer

