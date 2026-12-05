# 🎯 Technical Interview Preparation Guide

This document contains **in-depth technical questions and answers** about the Task Management System. It is designed to help you explain your backend architecture, database design, and code decisions confidently in a technical interview.

---

## 📌 1. Project Overview (High-Level)

**Q: Can you give me a brief overview of your project?**

**A:** "I built a full-stack Task Management System using the MEAN stack (MongoDB, Express.js, Angular, Node.js). It allows teams to organize tasks using a Kanban board with drag-and-drop, track deadlines with a calendar, and visualize progress with an analytics dashboard. It also includes secure JWT authentication with email OTP verification, role-based access (Admin/User), and a notification system for task assignments. The application is deployed live on Vercel (frontend), Render (backend), and MongoDB Atlas (database)."

---

## 🏗️ 2. Backend Architecture & Database Design

**Q: Can you explain the database schema for the User and Task models?**

**A:** "I have two main collections:
1.  **User:** Contains `name`, `email` (unique), `password` (hashed with bcrypt), `role` (user/admin), `isVerified` (boolean for OTP verification), `emailOtp`, and `emailOtpExpiry`.
2.  **Task:** Contains `title`, `description`, `status` (todo/in-progress/completed), `priority` (low/medium/high), `dueDate`, `user` (the creator, ObjectId reference), and `assignedTo` (the assignee, ObjectId reference). I also use `timestamps: true` to automatically add `createdAt` and `updatedAt`."

**Q: How did you handle relationships between Users and Tasks?**

**A:** "I used MongoDB references. The `Task` model has a `user` field (ObjectId) and an `assignedTo` field (ObjectId), both referencing the `User` collection. In the `getTasks` controller, I use `.populate('user', 'name email')` and `.populate('assignedTo', 'name email')` to fetch the user details along with the tasks. This allows the frontend to display who created and who is assigned to the task."

**Q: Why did you use MongoDB instead of a relational database like PostgreSQL?**

**A:** "MongoDB is a document-based NoSQL database, which is a natural fit for the MEAN stack. The task data is semi-structured (different fields for different tasks, like optional descriptions and due dates), and MongoDB's flexible schema allows me to add new fields easily. It also integrates seamlessly with Mongoose and Node.js."

---

## 🛡️ 3. Authentication & Security (Deep Dive)

**Q: How does your authentication middleware (`authMiddleware.js`) work?**

**A:** "It's a function that intercepts every protected route. It:
1.  Reads the `Authorization` header.
2.  Checks if it starts with `Bearer `.
3.  Extracts the JWT token.
4.  Verifies the token using `jwt.verify()` with the `JWT_SECRET`.
5.  If valid, it extracts the `userId` and `role` from the decoded token and attaches them to `req.userId` and `req.userRole`.
6.  If invalid, it returns a `401 Unauthorized` error.
7.  I also have a separate `authorizeRoles()` middleware to check if the user has the required role (e.g., `admin`)."

**Q: Where is the JWT stored on the frontend?**

**A:** "I store it in `localStorage`. The `authInterceptor` attaches it to every HTTP request. *[Interviewer might ask about the security risk of localStorage - see next question]*"

**Q: Is `localStorage` secure? What about XSS attacks?**

**A:** "It's a valid concern. `localStorage` is vulnerable to XSS (Cross-Site Scripting) attacks. To mitigate this, I have implemented input sanitization on the backend using `express-validator` (or a similar approach). For a production-grade app, I would recommend using `httpOnly` cookies with `SameSite=Strict` to prevent XSS and CSRF attacks. However, for this project, `localStorage` was chosen for simplicity and because the app doesn't handle sensitive financial data."

**Q: How did you implement the OTP for email verification?**

**A:** "In the `registerUser` controller, I generate a 6-digit OTP using `Math.random()`, save it to the user document with a 10-minute expiry (`Date.now() + 10 * 60 * 1000`), and send it via `nodemailer`. In the `verifyEmail` controller, I check if the OTP matches and if it hasn't expired. If valid, I set `isVerified: true` and generate the JWT."

---

## 📋 4. Task Management & Controllers

**Q: How does the `getTasks` controller handle different user roles?**

**A:** "It's a dynamic query. If the user is an admin (`req.userRole === 'admin'`), the query is `{}` (fetch all tasks). If the user is a regular user, the query is `{ $or: [{ user: req.userId }, { assignedTo: req.userId }] }`. This means a user can see tasks they created AND tasks assigned to them. I also added pagination using `.skip()` and `.limit()`."

**Q: How did you implement the "Assign to All Users" feature?**

**A:** "In the `createTask` controller, I check if `req.body.assignedTo === 'all'`. If so, I fetch all users from the database using `User.find()`. Then I use `Promise.all()` to create a separate task for each user, with `assignedTo: user._id`. This ensures that each user has their own independent task card."

**Q: How do you handle task updates (edit) and status updates (drag-and-drop)?**

**A:** "I have two separate routes:
1.  `PUT /api/tasks/:id` → calls `updateTask()` → updates all fields (title, description, priority, dueDate, status).
2.  `PATCH /api/tasks/:id/status` → calls `updateTaskStatus()` → only updates the `status` field.
The reason for separation is performance. Drag-and-drop only needs to update the status, so it uses the lighter `PATCH` endpoint."

**Q: What is the role of `findOneAndUpdate` with `{ new: true }`?**

**A:** "It returns the updated document instead of the old one. Without `{ new: true }`, it would return the document before the update, which would cause the frontend to display stale data."

---

## 🎨 5. Frontend & State Management

**Q: How does the frontend manage state (tasks, user data)?**

**A:** "I use **RxJS BehaviorSubject** in the `TaskService`. When tasks are loaded from the backend, I update the `BehaviorSubject`, and all subscribed components (Dashboard, Task Board) reactively update. This avoids prop drilling and keeps the UI in sync with the backend."

**Q: How did you implement the dark mode toggle?**

**A:** "I used CSS variables (`--primary-color`, `--dark-bg`). When the user toggles dark mode, I add a `dark-mode` class to the `<body>` element. I also use a `MutationObserver` to detect this class change and update the Chart.js colors dynamically without a page refresh."

**Q: How did you handle notifications for assigned tasks?**

**A:** "The `NavbarComponent` subscribes to the `tasks$` observable. It filters tasks where `assignedTo === currentUser._id` and `status !== 'completed'`. The count is displayed as a badge on the bell icon. The dropdown shows the list of assigned tasks with the assigner's name."

---

## 🚀 6. Deployment & DevOps

**Q: How did you configure the production API URL in Angular?**

**A:** "I use `environment.prod.ts` for production and `environment.ts` for development. In `angular.json`, I configured `fileReplacements` to replace `environment.ts` with `environment.prod.ts` during the production build. The `build` script in `package.json` runs `ng build --configuration production` to ensure the correct environment is used."

**Q: What was the most challenging part of the deployment process?**

**A:** "The most challenging part was CORS (Cross-Origin Resource Sharing). The frontend (Vercel) and backend (Render) are on different domains. I fixed it by configuring the `cors` middleware in Express to allow the Vercel URL as an origin and setting `credentials: true`."

**Q: How do you manage environment variables in production?**

**A:** "I store all sensitive data (MONGO_URI, JWT_SECRET, EMAIL_USER, EMAIL_PASS) in the Render dashboard's Environment Variables section. These are injected into the Node.js process at runtime. I never commit the `.env` file to GitHub."

---

## 🧠 7. Code Quality & Best Practices

**Q: How did you handle errors in the backend?**

**A:** "I used `try-catch` blocks in every controller. If an error occurs, I return a JSON response with the appropriate HTTP status code (400 for bad requests, 401 for unauthorized, 404 for not found, 500 for server errors). I also added `runValidators: true` in `findOneAndUpdate` to ensure schema validation is enforced during updates."

**Q: How did you handle errors in the frontend?**

**A:** "I used RxJS `catchError` operators in the services. When an error occurs, I use `MatSnackBar` to show a user-friendly message. I also implemented **optimistic updates** — if a task update fails, I revert the UI to its original state and show an error toast."

**Q: How did you ensure the UI is responsive?**

**A:** "I used CSS Grid and Flexbox. For the Kanban board, I used `grid-template-columns: repeat(3, 1fr)` for desktop and `grid-template-columns: 1fr` for mobile. I also added media queries for the sidebar and dashboard layout."

---

## 🔮 8. Future Improvements (Technical)

**Q: What technical improvements would you make to this project?**

**A:** "I would:
1.  Replace `localStorage` with `httpOnly` cookies for better security.
2.  Add **WebSockets (Socket.IO)** for real-time task updates (so users see changes instantly without refreshing).
3.  Implement **role-based access control (RBAC)** with granular permissions.
4.  Add **task comments and attachments** using Multer for file uploads.
5.  Write **unit tests** using Jasmine/Karma for Angular and Jest for Node.js.
6.  Set up a **CI/CD pipeline** with GitHub Actions for automated testing and deployment."

---

## 💡 Quick Tip for Interviews

When explaining your code, always follow the **"Why"** principle:
- **What** did you build? (e.g., "I built a drag-and-drop Kanban board.")
- **Why** did you build it that way? (e.g., "I used Angular CDK because it provides built-in drag-and-drop functionality and integrates well with Angular.")
- **How** does it work? (e.g., "The `drop()` method updates the task status via a `PATCH` request to the backend.")

---

⭐ **Good luck with your interviews! You've built a solid, production-ready project.** 🚀