# 🚀 Task Management System

![Angular](https://img.shields.io/badge/Angular-17-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)

A full-stack task management application built using Angular, Node.js, Express.js and MongoDB. It helps users organise tasks, track progress and manage deadlines through an interactive Kanban board, calendar integration and an analytics dashboard.

The application includes JWT-based authentication, email OTP verification, password recovery and user-specific task management.

---

## ✨ Key Features

### 🔐 Authentication & Security
- User registration and login.
- Email verification using OTP.
- Forgot password and password reset using OTP.
- Resend OTP functionality.
- JWT-based authentication.
- Protected routes using Angular route guards.
- HTTP interceptor for attaching authentication tokens to API requests.
- Password hashing using bcrypt.

### 📋 Task Management
- Create, view, update and delete tasks.
- Organise tasks into To Do, In Progress and Completed.
- Interactive Kanban board with drag-and-drop functionality.
- Update task status by moving cards between columns.
- Manage task priorities and due dates.
- Identify overdue tasks.
- User-specific task data isolation.

### 📅 Calendar & Filtering
- Calendar integration using FullCalendar.
- View tasks based on scheduled dates.
- Filter tasks by date and other available criteria.
- Search and sort tasks.
- Pagination for task listings.

### 📊 Dashboard & User Interface
- Dashboard displaying task statistics.
- Task distribution by status.
- Upcoming and overdue task information.
- Responsive user interface.
- Light and dark mode support.

---

## 📸 Application Screenshots

The following screenshots demonstrate the application's main functionality.

### Dashboard

| Light Mode | Dark Mode |
|:---:|:---:|
| ![Dashboard Light](screenshots/dashboard-light.png) | ![Dashboard Dark](screenshots/dashboard-dark.png) |

### Task Management

| Kanban Board | Calendar View |
|:---:|:---:|
| ![Kanban Board](screenshots/kanban-board.png) | ![Calendar View](screenshots/calendar-view.png) |

### Authentication

| Login | Registration |
|:---:|:---:|
| ![Login](screenshots/login.png) | ![Registration](screenshots/register.png) |

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Angular 17, TypeScript, HTML, CSS |
| UI Components | Angular Material |
| State Management | RxJS, BehaviorSubject |
| Drag and Drop | Angular CDK |
| Calendar | FullCalendar |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Email Services | Nodemailer |
| API Communication | REST APIs, Angular HttpClient |

---

## 🌐 Live Demo

You can access the deployed application here:

- **Frontend:** [https://task-management-application-project-tawny.vercel.app](https://task-management-application-project-tawny.vercel.app)
- **Backend API:** [https://task-manager-backend-2ugo.onrender.com](https://task-manager-backend-2ugo.onrender.com)

---

## 📚 Documentation

For a deeper understanding of this project:

- **[Backend Architecture](./ARCHITECTURE.md)** – Explains the system design, database models, authentication flow, and security decisions.
- **[Backend Interview Questions](./docs/BACKEND_INTERVIEW_QUESTIONS.md)** – 50+ technical questions with detailed answers (for interview preparation).
- **[Project Interview Questions](./INTERVIEW_QUESTIONS.md)** – High-level Q&A about the project (for general interviews).

---

## 🏗️ Application Architecture

The application follows a client-server architecture.

```mermaid
flowchart TD
    A[User] --> B[Angular Frontend]

    B --> C[Angular Components]
    C --> D[Angular Services]

    D --> E[HTTP Interceptor]
    E --> F[Express REST API]

    F --> G[Authentication Middleware]
    G --> H[Controllers]

    H --> I[Mongoose Models]
    I --> J[(MongoDB)]

    J --> I
    I --> H
    H --> F
    F --> B
```

### Application Workflow

1. Users interact with the Angular frontend.
2. Angular services communicate with the backend through HTTP requests.
3. The HTTP interceptor attaches the JWT token to authenticated requests.
4. Express handles incoming API requests.
5. Authentication middleware validates protected requests.
6. Controllers process application logic.
7. Mongoose communicates with MongoDB.
8. The backend returns responses to the frontend.

---

## 🔑 Authentication Workflow

The application uses JWT-based authentication with email OTP verification.

1. User submits registration details.
2. Backend generates an OTP and sends it to the registered email address.
3. User verifies the OTP.
4. User can log in with their credentials.
5. Backend validates the credentials and issues a JWT.
6. Frontend stores the authentication token in localStorage.
7. HTTP interceptor attaches the token to protected API requests.
8. Route guards restrict access to protected application pages.

---

## 📂 Project Structure

```text
Task-Management-Project/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── guards/
│   │   │   │   ├── interceptors/
│   │   │   │   └── services/
│   │   │   │
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── models/
│   │   │   └── app.routes.ts
│   │   │
│   │   ├── assets/
│   │   ├── styles.css
│   │   └── main.ts
│   │
│   ├── package.json
│   └── angular.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── docs/
│   └── screenshots/
│
└── README.md
```

---

## 🚀 Getting Started

Follow these instructions to run the application locally.

### Prerequisites

Make sure you have installed:

- Node.js (v18 or later)
- npm
- Angular CLI
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Harshavardhan3535/Task-Management-Project.git

cd Task-Management-Project
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_google_app_password
```

Replace the placeholder values with your actual configuration.

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Start the Angular development server:

```bash
ng serve
```

Open your browser:

```text
http://localhost:4200
```

**Note:** The frontend and backend must both be running for the application to work correctly.

---

## 🔌 API Documentation

The backend exposes REST API endpoints for authentication and task management.

| Module | Functionality |
|---|---|
| Authentication | Registration, login, email verification and password recovery |
| Tasks | Create, retrieve, update and delete tasks |
| Task Status | Update task status through Kanban operations |
| User Management | User-specific task access |
| Calendar | Retrieve tasks for calendar display |
| Dashboard | Retrieve task statistics |

For exact endpoint URLs, HTTP methods and request formats, refer to the backend route definitions.

---

## 🔒 Security Considerations

- Passwords are hashed before storage.
- JWT authentication protects authorised API operations.
- Authentication middleware validates protected requests.
- User-specific task access prevents users from accessing other users' tasks.
- Sensitive configuration values are stored in environment variables.
- Environment files are excluded from version control.

---

## 🔮 Future Improvements

- Role-based access control.
- Real-time task updates using WebSockets.
- Task comments and attachments.
- Bulk task operations.
- Recurring tasks and reminders.
- Application deployment.

---

---

## 👥 Team

This project was developed as a collaborative effort by:

| Name | Role | GitHub |
| :--- | :--- | :--- |
| **Harsha Vardhan** | Full Stack Developer (Lead) | [@Harshavardhan3535](https://github.com/Harshavardhan3535) |
| **P. Chandana** | Frontend Developer | [@chandana-p-12](https://github.com/chandana-p-12)     |
| **S. Harsha Vardhan** | UI/UX Developer | [@Harshavardhan-eng](https://github.com/Harshavardhan-eng) |
| **P. Lavanya** | Tester | [@PuriniLavanya](https://github.com/PuriniLavanya) |
| **R. G. Raju** | Documentation Manager | — |

**Institution:** Sri Venkateswara College Of Engineering & Technology, Chittoor.
**Academic Year:** 2025-2026

⭐ If you find this project useful, consider giving the repository a star!