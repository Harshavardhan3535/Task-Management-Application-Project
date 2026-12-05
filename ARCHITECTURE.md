# Backend Architecture & Design Decisions

This document describes the backend architecture of the Task Management
System, the responsibilities of its main layers, and the reasoning
behind its key design choices.

## 1. System Overview

The application uses an Angular frontend and a REST API built with
Node.js and Express.js. MongoDB is used for persistence, with Mongoose
providing schema modelling and database access.

The backend is responsible for:

-   User registration, email OTP verification, login, and password
    recovery.
-   Issuing and validating JSON Web Tokens (JWTs) for authenticated
    sessions.
-   Creating, retrieving, updating, and deleting tasks.
-   Enforcing user-level access to task resources.
-   Returning structured JSON responses to the frontend.

### Technology Stack

  Area                              Technology
  --------------------------------- --------------------------
  Runtime                           Node.js
  API framework                     Express.js
  Database                          MongoDB
  Database modelling                Mongoose
  Authentication                    JSON Web Tokens (JWT)
  Password hashing                  bcrypt
  Email verification and recovery   OTP-based email workflow
  Frontend                          Angular

## 2. Backend Layering

The backend follows a route--middleware--controller--model structure.
Keeping these responsibilities separate makes the API easier to
understand, test, and maintain.

  -----------------------------------------------------------------------
  Layer                               Responsibility
  ----------------------------------- -----------------------------------
  Routes                              Declare API endpoints and connect
                                      them to middleware and controller
                                      functions.

  Middleware                          Handle shared request processing,
                                      such as parsing, CORS
                                      configuration, and authentication
                                      checks.

  Controllers                         Process requests, apply application
                                      rules, interact with models, and
                                      send responses.

  Models                              Define MongoDB document structure
                                      and provide database operations
                                      through Mongoose.
  -----------------------------------------------------------------------

### Request Lifecycle

A typical protected task request follows this path:

``` text
Angular Client
     |
     | HTTP request + Authorization: Bearer <token>
     v
Express Application
     |
     v
Global Middleware
(CORS, JSON parsing, etc.)
     |
     v
Task Route
     |
     v
JWT Authentication Middleware
     |
     v
Task Controller
     |
     v
Mongoose Model
     |
     v
MongoDB
     |
     v
JSON Response
     |
     v
Angular Client
```

Public authentication endpoints do not require a previously issued
access token. Protected endpoints pass through the authentication
middleware before their controller is executed.

> The exact middleware order and route names should match the current
> application entry point and route files.

## 3. Data Modelling

MongoDB stores application data as documents. Mongoose schemas define
the expected structure and validation rules for the documents used by
the application.

### User data

The user data model supports account identity, authentication, and email
verification. Passwords should be stored as bcrypt hashes rather than
plain text. OTP values and expiry information support verification and
password-recovery workflows.

Conceptually, the user record contains:

  -----------------------------------------------------------------------
  Field purpose                       Description
  ----------------------------------- -----------------------------------
  Name and email                      Identify the account.

  Password hash                       Stores the hashed password, not the
                                      original password.

  Verification status                 Records whether the email
                                      verification process is complete.

  OTP and expiry data                 Supports time-limited verification
                                      or recovery flows.

  Timestamps                          Record document creation and update
                                      times when enabled in the schema.
  -----------------------------------------------------------------------

### Task data

A task contains the information needed to display and manage an item of
work, such as its title, description, status, priority, and due date.

A task is associated with its owning user. This association is important
for ensuring that one user cannot access another user's private tasks
merely by changing a task ID in an API request.

  Field purpose           Description
  ----------------------- ---------------------------------------------------------
  Title and description   Describe the work item.
  Status                  Represents the task's workflow state.
  Priority                Represents the task's priority.
  Due date                Supports deadline-based views and overdue calculations.
  User reference          Associates the task with its owner.
  Timestamps              Support creation and update tracking when enabled.

The exact field names, enum values, defaults, and optional references
are defined by the current Mongoose schemas. This overview intentionally
describes their roles rather than claiming a schema that may differ from
the source code.

### User--Task Relationship

The task's user reference establishes an ownership relationship:

-   One user can own multiple tasks.
-   Each task belongs to its owning user.

Mongoose's `populate()` can resolve referenced documents when related
information is needed. Population should not be described as a
guaranteed single database query: depending on the operation, Mongoose
may execute additional queries to retrieve referenced documents.

## 4. Authentication and Access Control

### Authentication Flow

1.  **Registration:** The client submits account details. The backend
    validates the request, hashes the password, and starts the email
    verification workflow.
2.  **Email verification:** The client submits the OTP. The backend
    checks the OTP and its validity period before marking the account as
    verified.
3.  **Login:** The backend checks the submitted credentials and, when
    valid, issues a signed JWT.
4.  **Authenticated requests:** The client sends the token in the
    `Authorization` header using the Bearer scheme.
5.  **Token verification:** Authentication middleware verifies the token
    and makes the authenticated user's identity available to protected
    request handlers.

### Task Ownership

Authentication establishes who is making a request. The task controller
must also enforce which records that user is allowed to access.

For example, an ownership-aware database operation can constrain a task
lookup by both its ID and the authenticated user's ID:

``` javascript
const task = await Task.findOne({
  _id: taskId,
  user: req.userId
});
```

The field names in this example must be consistent with the actual task
schema and authentication middleware. Applying the ownership condition
at the database-query level helps prevent users from reading, updating,
or deleting another user's task by supplying its identifier.

### Role-Based Authorization

A role field or role value in a JWT does not, by itself, provide
complete role-based access control. RBAC requires server-side
authorization checks on protected routes and must be verified in the
route and middleware implementation.

This document does not claim that a complete admin API or admin
permission system is implemented. Add those details only after
confirming the corresponding routes, middleware, and controller-level
restrictions in the source code.

## 5. Security Design

The backend uses several security-related mechanisms. Their
effectiveness depends on correct configuration and implementation.

  -----------------------------------------------------------------------
  Concern                             Design approach
  ----------------------------------- -----------------------------------
  Password storage                    Hash passwords with bcrypt; never
                                      store plaintext passwords.

  Token validation                    Verify JWT signatures and expiry
                                      with `jwt.verify()` on protected
                                      requests.

  Resource access                     Scope task operations to the
                                      authenticated user's ownership.

  Configuration secrets               Keep database credentials, JWT
                                      secrets, and email credentials in
                                      environment variables.

  Request origin                      Configure CORS with the frontend
                                      origins that the application is
                                      intended to accept.

  Input handling                      Validate and constrain incoming
                                      data before using it in application
                                      logic or database operations.
  -----------------------------------------------------------------------

No single measure makes an API completely secure. Production deployments
should also consider rate limiting, secure cookie or token-storage
choices, HTTPS, careful error handling, dependency updates, and security
testing.

## 6. API Design

The backend exposes REST-style HTTP endpoints. Routes group related
operations, while controllers handle request processing and response
generation.

The main API areas are:

  -----------------------------------------------------------------------
  API area                            Purpose
  ----------------------------------- -----------------------------------
  Authentication                      Account registration, email
                                      verification, login, and password
                                      recovery.

  Tasks                               Task creation, retrieval, updating,
                                      and deletion.
  -----------------------------------------------------------------------

The exact endpoint paths, HTTP methods, request fields, response
formats, and status codes should be taken from the current route and
controller files. Avoid documenting endpoints that are only planned or
that no longer exist.

## 7. Performance and Maintainability

The following are useful design considerations for this application.
They should be described as implemented optimisations only where the
source code confirms them.

-   **Pagination:** Applying `skip()` and `limit()` can reduce the
    amount of task data returned in a single response.
-   **Filtering:** Filtering by task attributes can avoid sending
    unrelated records to the frontend.
-   **Indexes:** Indexes should be selected based on actual query
    patterns and verified against the schema or database. Do not claim
    particular compound indexes unless they are defined and deployed.
-   **Population:** Use Mongoose population only when related document
    data is required; it can add database work.
-   **Separation of concerns:** Keeping routes, middleware, controllers,
    and models separate makes changes easier to isolate and maintain.

## 8. Future Improvements

These are potential enhancements, not claims about existing
functionality:

-   Add rate limiting to sensitive authentication endpoints.
-   Add automated API tests with tools such as Jest and Supertest.
-   Introduce Redis caching for expensive or frequently requested
    dashboard data if profiling shows a need.
-   Add real-time task updates using WebSockets or Socket.IO.
-   Complete and test role-based authorization if admin functionality is
    required.
-   Review database indexes using measured query patterns.
-   Configure and document production deployment, monitoring, and
    environment management.

------------------------------------------------------------------------

**Documentation note:** Keep this file aligned with the current source
code. When routes, schemas, middleware, or deployment configuration
change, update the corresponding sections so this document remains an
accurate description of the application.
