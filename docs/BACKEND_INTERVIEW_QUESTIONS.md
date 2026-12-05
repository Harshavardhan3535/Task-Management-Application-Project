# Backend Developer Interview Preparation --- Task Management System

> **Purpose:** Use this document to explain the backend you actually
> built, defend your design decisions, and answer follow-up questions
> without exaggerating your experience.
>
> **Project stack:** Node.js, Express.js, MongoDB, Mongoose, JWT,
> bcrypt, and Nodemailer.
>
> **Accuracy rule:** This guide is based on the project details
> currently established in our discussions. It does not assume that
> deployment, Jest tests, Redis, rate limiting, full role-based access
> control, real-time notifications, or every admin feature is
> implemented. Before an interview, compare every
> implementation-specific answer with your current source code.

------------------------------------------------------------------------

## 1. Project overview

### Q1. Explain your Task Management System.

**Interview answer:**

"My Task Management System is a full-stack application with an Angular
frontend and a Node.js/Express backend. The backend exposes REST APIs
for authentication and task operations. MongoDB stores user and task
data, and Mongoose is used to define schemas and interact with the
database.

The authentication flow includes registration, email OTP verification,
login, and password recovery. Protected task endpoints use JWT
authentication. Task operations are scoped to the logged-in user so that
one user cannot access another user's tasks."

**Be ready to explain:** - How the frontend sends an HTTP request to the
backend. - Where the JWT is stored and how it is sent with protected
requests. - How the backend identifies the logged-in user. - How task
queries enforce user-level data isolation.

### Q2. Why did you choose Node.js and Express?

**Interview answer:**

"Node.js lets me use JavaScript on the server, while Express provides a
lightweight framework for defining routes and middleware. Express gave
me control over the request flow without requiring a large framework
structure."

**Examples:** - I use routes to expose endpoints such as registration
and task operations. - I use middleware to validate authentication
before protected controllers execute.

### Q3. Why did you use MongoDB and Mongoose?

**Interview answer:**

"MongoDB stores application data as documents, which works well for the
user and task records in this application. Mongoose adds schema
definitions, validation, model methods, and a structured way to query
MongoDB from Node.js."

**Examples:** - A user document stores account-related fields. - A task
document stores task details and a reference to its owner.

Do not claim MongoDB is automatically faster or better than SQL. Explain
why its document model was suitable for this project.

------------------------------------------------------------------------

## 2. Express.js and request flow

### Q4. Explain the flow of a request through your Express backend.

**Interview answer:**

"A request reaches the Express application and passes through the
middleware registered before its route. Express then matches the HTTP
method and URL to a route. For a protected route, authentication
middleware verifies the JWT and identifies the user. The controller
performs the requested operation, usually through a Mongoose model, and
sends an HTTP response."

Typical flow:

``` text
Client (Angular)
      |
      v
HTTP Request
      |
      v
Express Middleware
      |
      v
Route Matching
      |
      v
Authentication Middleware (protected routes)
      |
      v
Controller
      |
      v
Mongoose Model
      |
      v
MongoDB
      |
      v
JSON Response
```

The exact middleware order depends on your `server.js` or application
entry file. Be prepared to point to the actual order in your code.

### Q5. What is middleware in Express?

**Interview answer:**

"Middleware is a function that has access to the request, response, and
next function. It can execute logic, modify the request or response, end
the request, or pass control to the next middleware."

**Examples:** - `express.json()` parses incoming JSON request bodies. -
Authentication middleware verifies a JWT before allowing access to a
protected route.

### Q6. What is the difference between `app.use()` and `app.get()`?

**Interview answer:**

"`app.use()` registers middleware and can mount middleware or routers.
`app.get()` registers a route handler for GET requests at a particular
path."

``` javascript
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'Server is running' });
});
```

### Q7. Why separate routes, controllers, models, and middleware?

**Interview answer:**

"Separating responsibilities makes the backend easier to understand,
test, and maintain. Routes define API paths, controllers handle
request-level application logic, models represent database data, and
middleware handles reusable request processing such as authentication."

Do not claim that merely creating separate files automatically
guarantees the Single Responsibility Principle. The responsibilities
inside the files must also be separated sensibly.

### Q8. What is the difference between `req.params`, `req.query`, and `req.body`?

**Interview answer:**

"`req.params` contains values from named URL path segments, `req.query`
contains query-string values, and `req.body` contains data sent in the
request body after the appropriate body-parsing middleware."

**Examples:**

``` text
GET /api/tasks/123
req.params.id = "123"

GET /api/tasks?page=2&limit=10
req.query.page = "2"
req.query.limit = "10"

POST /api/tasks
req.body = { title: "Prepare interview notes" }
```

------------------------------------------------------------------------

## 3. MongoDB and Mongoose

### Q9. What is the difference between `find()` and `findOne()`?

**Interview answer:**

"`find()` returns an array of matching documents. If there are no
matches, it returns an empty array. `findOne()` returns the first
matching document or `null` if no document matches."

``` javascript
const tasks = await Task.find({ user: userId });
const task = await Task.findOne({ _id: taskId, user: userId });
```

### Q10. What is the difference between MongoDB and Mongoose?

**Interview answer:**

"MongoDB is the database. Mongoose is an Object Data Modeling library
for Node.js that provides schemas, models, validation, and convenient
database operations."

### Q11. What is a schema in Mongoose?

**Interview answer:**

"A schema defines the structure and rules for documents in a MongoDB
collection. It can specify field types, required fields, defaults,
validation rules, and relationships through references."

``` javascript
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});
```

This is an illustrative example. Use the actual field names and
constraints from your model when discussing your project.

### Q12. What does `.populate()` do?

**Interview answer:**

"`populate()` replaces a referenced ObjectId in the returned Mongoose
document with the related document, or selected fields from it. It is
useful when I need related information, such as the owner's name, along
with a task."

``` javascript
const tasks = await Task.find({ user: userId })
  .populate('user', 'name email');
```

**Important correction:** Do not say that Mongoose `populate()` always
performs a MongoDB `$lookup` in one query. Mongoose commonly performs
separate query operations for population. MongoDB aggregation with
`$lookup` is a different mechanism.

### Q13. What is an aggregation pipeline?

**Interview answer:**

"An aggregation pipeline processes documents through stages. Each stage
can filter, group, sort, reshape, or calculate data. It is useful for
server-side summaries and analytics."

Example of grouping tasks by status:

``` javascript
const summary = await Task.aggregate([
  { $match: { user: userId } },
  {
    $group: {
      _id: '$status',
      count: { $sum: 1 }
    }
  }
]);
```

Only say you use aggregation in the project if this or equivalent
aggregation logic is present in your code. Otherwise, describe it as a
possible improvement.

### Q14. What is an index in MongoDB?

**Interview answer:**

"An index is a data structure that helps MongoDB locate documents
without scanning every document in a collection. Indexes can improve
read performance, but they consume storage and add work to writes."

**Examples:** - A unique index on an email field can enforce uniqueness
and support email lookups. - A compound index may help a frequent query
that filters by user and sorts by creation date.

Do not claim that your project has particular indexes until you confirm
them in the schema or database configuration. A Mongoose `unique: true`
option is an index declaration, not a normal validation rule.

### Q15. How do you implement pagination?

**Interview answer:**

"Pagination limits the number of records returned in one request. With
page and limit values, the offset is calculated as `(page - 1) * limit`.
Mongoose supports this with `skip()` and `limit()`."

``` javascript
const page = Math.max(Number(req.query.page) || 1, 1);
const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
const skip = (page - 1) * limit;

const [tasks, total] = await Promise.all([
  Task.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit),
  Task.countDocuments({ user: userId })
]);
```

This is a representative implementation. Check your actual controller
before claiming the exact defaults, maximum limit, sorting, or use of
`Promise.all()`.

### Q16. How do you prevent one user from accessing another user's tasks?

**Interview answer:**

"I do not rely only on the task ID supplied by the client. The backend
gets the authenticated user's ID from the verified token and includes
that user ID in the database query. That way, the query must match both
the task and its owner."

``` javascript
const task = await Task.findOne({
  _id: req.params.id,
  user: req.userId
});
```

Use your actual request property and schema field names. This ownership
check should apply to reads, updates, and deletes.

### Q17. What is the difference between `deleteOne()` and `findByIdAndDelete()`?

**Interview answer:**

"`deleteOne()` deletes a document matching a filter and returns deletion
information. `findByIdAndDelete()` finds a document by its ID and
deletes it, returning the deleted document or `null`."

For user-owned data, use an ownership-aware filter rather than deleting
solely by an ID supplied by the client.

### Q18. What happens if two users update the same task at the same time?

**Interview answer:**

"That is a concurrent update problem. The correct approach depends on
the business rule. A single MongoDB document update is atomic, but that
does not automatically prevent one user's later update from overwriting
another user's earlier update. If conflicting updates must be detected,
I can use optimistic concurrency or a conditional update based on a
version or expected current value."

Do not claim that your project already handles this unless you
implemented and tested a concurrency strategy.

------------------------------------------------------------------------

## 4. Authentication and security

### Q19. Explain the registration and email OTP verification flow.

**Interview answer:**

"The user submits registration details. The backend validates the input
and handles the account and OTP flow. An OTP is sent to the user's email
through the mail service. The user submits the OTP, and the backend
checks whether it is valid and has not expired. After successful
verification, the account can proceed through the application's
verified-user flow."

Be ready to show the actual controller and explain: - Whether the user
record is created before or after verification. - Where the OTP and
expiry are stored. - Whether the OTP is hashed before storage. - How
resend OTP works. - What happens when the OTP expires or is incorrect.

Do not invent these implementation details. Read your actual code before
the interview.

### Q20. What is JWT?

**Interview answer:**

"JWT stands for JSON Web Token. It is a compact token format commonly
used to transmit signed claims between a client and server. In my
application, the backend issues a token after successful authentication,
and protected API requests use that token to identify the user."

A JWT has three encoded parts:

1.  **Header:** identifies token type and signing algorithm.
2.  **Payload:** contains claims, such as a user identifier and expiry.
3.  **Signature:** allows the server to verify that the token has not
    been modified.

A signed JWT is not automatically encrypted. Do not put passwords or
other secrets in its payload.

### Q21. What is the difference between `jwt.verify()` and `jwt.decode()`?

**Interview answer:**

"`jwt.decode()` reads the token payload but does not verify its
signature. `jwt.verify()` checks the token's signature and validates
relevant registered claims, such as expiry. Authentication middleware
should use verification, not decoding alone, to trust a token."

### Q22. What happens in your authentication middleware?

**Interview answer:**

"The middleware reads the token from the expected request location,
validates it using the server's secret or key, and extracts the trusted
user identity from the verified payload. It attaches the identity to the
request and calls `next()`. If the token is missing or invalid, it
returns an authentication error."

Be ready to identify: - The exact header format your frontend sends. -
The exact request property attached by middleware, such as
`req.userId`. - The status codes returned for missing, invalid, or
expired tokens.

### Q23. What is the difference between authentication and authorization?

**Interview answer:**

"Authentication answers 'Who are you?' Authorization answers 'What are
you allowed to do?' JWT verification can authenticate a user. A separate
permission check is needed to decide whether that user can perform a
particular action."

**Examples:** - Authentication: verifying that a request has a valid
token. - Authorization: checking whether the authenticated user owns the
task being updated.

Do not claim full admin role-based access control unless role checks are
enforced on the backend routes and controllers---not merely displayed in
the UI.

### Q24. What is the difference between HTTP 401 and 403?

**Interview answer:**

"401 means the request lacks valid authentication credentials. 403 means
the server understood the request but refuses to authorize the action.
In practice, an unauthenticated request may receive 401, while an
authenticated user who lacks permission may receive 403."

### Q25. How are passwords stored securely?

**Interview answer:**

"Passwords should not be stored as plain text. A password-hashing
function such as bcrypt stores a hash that can be checked later using a
comparison function. During login, the submitted password is compared
with the stored hash."

``` javascript
const hashedPassword = await bcrypt.hash(password, 10);
const isMatch = await bcrypt.compare(password, user.password);
```

The cost factor shown is an example. State the actual value used by your
code.

### Q26. How do you protect against NoSQL injection?

**Interview answer:**

"I validate incoming data and avoid passing untrusted objects directly
into database filters. I allow only expected fields and types, and I
avoid constructing queries from arbitrary client-supplied objects. I
also use validation and sanitization appropriate to the application."

**Important:** Do not claim that Mongoose automatically prevents all
NoSQL injection. Mongoose casting and schema validation are not a
complete security boundary.

### Q27. How would you protect the login endpoint against brute-force attacks?

**Interview answer:**

"An attacker may repeatedly submit passwords to guess an account's
credentials. I would apply rate limiting to authentication endpoints,
monitor repeated failures, and consider progressive delays or temporary
account protections. I would also avoid responses that reveal whether an
email address exists."

If rate limiting is not currently implemented, say clearly: "I have not
implemented rate limiting yet; it is a security improvement I would
add."

### Q28. What is CORS?

**Interview answer:**

"CORS stands for Cross-Origin Resource Sharing. It is a browser-enforced
mechanism that controls whether frontend JavaScript from one origin can
read responses from another origin. The backend sends CORS headers to
specify which origins and methods are allowed."

Do not say CORS is authentication or that it protects an API from all
non-browser clients. It does not.

------------------------------------------------------------------------

## 5. Error handling and API design

### Q29. How do you handle errors in an Express controller?

**Interview answer:**

"An API should handle expected failures and return meaningful HTTP
status codes and JSON responses. For asynchronous controller logic,
errors need to be caught and passed to the error-handling flow or
handled consistently in the controller."

Examples of useful status codes:

  Status   Meaning                 Example
  -------- ----------------------- ------------------------------------------
  200      OK                      Task fetched or updated
  201      Created                 Task created
  400      Bad Request             Invalid input
  401      Unauthorized            Missing or invalid token
  403      Forbidden               Authenticated user lacks permission
  404      Not Found               Task does not exist or is not accessible
  500      Internal Server Error   Unexpected server failure

### Q30. What is centralized error-handling middleware?

**Interview answer:**

"It is an Express error-handling middleware registered after the routes.
Controllers or middleware pass errors to it, and it formats consistent
error responses. It also helps avoid exposing internal stack traces to
clients."

``` javascript
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    message: statusCode === 500
      ? 'Internal server error'
      : err.message
  });
});
```

This is an example, not proof that your project already has a
centralized handler. Confirm your application entry file before saying
it does.

### Q31. What is REST?

**Interview answer:**

"REST is an architectural style for designing network APIs around
resources. A REST-style API uses resource-oriented URLs and HTTP methods
to perform operations."

**Examples:** - `GET /api/tasks` retrieves tasks. - `POST /api/tasks`
creates a task. - `PUT /api/tasks/:id` updates a task. -
`DELETE /api/tasks/:id` deletes a task.

The exact endpoints and semantics must match your implementation.

### Q32. What is the difference between PUT and PATCH?

**Interview answer:**

"PUT is generally used to replace a resource representation, while PATCH
applies a partial modification. Actual API implementations sometimes use
PUT for partial updates, but the API should be consistent and clearly
documented."

------------------------------------------------------------------------

## 6. Performance and scalability

### Q33. How would you improve the performance of the task-list endpoint?

**Interview answer:**

"I would first measure the endpoint and inspect the query pattern.
Possible improvements include pagination, indexes that match common
filters and sorting, returning only required fields, and avoiding
repeated database queries."

**Examples:** - Add a suitable compound index for a frequent
user-and-date query after checking query plans. - Use `.select()` to
return only the fields required by the list view.

Do not add indexes blindly. Every index has storage and write costs.

### Q34. What is the N+1 query problem?

**Interview answer:**

"The N+1 problem happens when an application retrieves a list and then
performs another query for each item to retrieve related data. This can
create many database round trips. Depending on the data model, I can
reduce the problem through population, aggregation, or a redesigned
query."

Do not claim that `.populate()` always means exactly one database query.
Explain the actual query behaviour when asked.

### Q35. What is caching? How could Redis help?

**Interview answer:**

"Caching stores data temporarily so repeated requests can be served
without repeating expensive work. Redis is an in-memory data store often
used for caching. In this project, I could evaluate caching for
frequently requested dashboard summaries, but I would need cache
invalidation when tasks change."

If Redis is not installed and used in your project, describe it only as
a future improvement.

### Q36. Why is pagination important?

**Interview answer:**

"Returning every task in one response becomes inefficient as the
collection grows. Pagination limits response size, reduces unnecessary
data transfer, and makes the interface easier to navigate."

------------------------------------------------------------------------

## 7. Testing and debugging

### Q37. How did you test your backend APIs?

**Interview answer:**

"Postman can be used to test backend endpoints independently of the
Angular interface. I test the request method, URL, headers, body, status
code, and response. For protected routes, I also test missing, invalid,
and valid tokens."

Only name tools and tests you personally used. Do not claim Jest,
Supertest, or automated test coverage unless those tests exist in your
repository.

### Q38. How would you debug a 500 Internal Server Error?

**Interview answer:**

"I would reproduce the request, inspect the backend terminal or
deployment logs, read the stack trace, and identify the failing
controller or database operation. Then I would check the input, database
state, environment variables, and assumptions around the failing code."

**Examples:** - A database connection failure may prevent a query from
completing. - Accessing a property on `null` may cause a controller to
throw an exception.

### Q39. How would you test task ownership security?

**Interview answer:**

"I would create two test users. User A creates a task. Then I would
authenticate as User B and try to fetch, update, and delete User A's
task. The backend should not expose or modify that task."

This is an important test because checking only whether a route requires
a token does not prove that user-level isolation works.

------------------------------------------------------------------------

## 8. Deployment and environment configuration

### Q40. How do you manage environment variables?

**Interview answer:**

"Environment variables keep configuration and secrets outside source
code. The application reads them through `process.env`. Local
development commonly uses a `.env` file, while deployment platforms
provide environment-variable settings."

Examples include: - Database connection URI. - JWT signing secret. -
Email service credentials.

Never commit real secrets, database credentials, or email app passwords
to GitHub. Confirm that `.env` is ignored by `.gitignore`.

### Q41. What is the difference between `npm install` and `npm ci`?

**Interview answer:**

"`npm install` installs dependencies and may update the lockfile when
dependency information changes. `npm ci` installs from the lockfile,
requires it to match `package.json`, and is designed for clean,
repeatable CI environments."

### Q42. How would you deploy this application?

**Interview answer:**

"I would deploy the Angular frontend and Node.js backend as separate
services, configure the frontend with the backend API URL, provision a
hosted MongoDB database, and set secrets through the hosting provider's
environment settings. I would also configure CORS for the deployed
frontend origin and verify the production API flow."

This is a deployment approach, not a claim that the project is already
deployed. Mention actual providers only if you have deployed and tested
the application there.

------------------------------------------------------------------------

## 9. Project-specific problem solving

### Q43. How do you handle task status changes?

**Interview answer:**

"The client sends a request to update a task's status. The backend
should validate the requested status, verify that the task belongs to
the authenticated user, update the document, and return the updated
result."

Be prepared to explain how the frontend's Kanban interaction maps to the
backend update request. Do not claim that drag-and-drop persistence
works until you have tested moving a card between columns and refreshing
the page.

### Q44. How do you handle date filters and overdue tasks?

**Interview answer:**

"Date filtering should be performed using validated date values and
database query conditions. An overdue task is generally a task whose due
date is before the current time and whose status is not completed. The
application should use a consistent timezone strategy."

Be ready to explain: - Whether the backend or frontend calculates
overdue status. - Whether due dates are stored as JavaScript dates. -
How date-only values and timezone boundaries are handled.

### Q45. How do you prevent users from submitting invalid task data?

**Interview answer:**

"I validate data on the backend instead of trusting frontend validation.
For example, I check required fields, expected data types, allowed
status values, and date formats before saving or updating a task."

Frontend validation improves usability, but backend validation is still
necessary because API requests can be sent without using the UI.

------------------------------------------------------------------------

## 10. Design trade-offs and future improvements

### Q46. What security improvements would you add?

**Interview answer:**

"I would review the complete authentication flow and add protections
such as rate limiting, strict input validation, secure cookie or
token-storage decisions, appropriate security headers, and careful
secret management. I would also test authorization boundaries and avoid
leaking sensitive error details."

Only describe completed protections as implemented. Present the rest as
planned work.

### Q47. How would you add real-time notifications?

**Interview answer:**

"I could use WebSockets, for example through Socket.IO, to maintain a
persistent connection between the client and server. When a relevant
event occurs, the backend can emit a notification to the intended user.
I would also need authentication for socket connections and rules to
ensure users receive only their own notifications."

Do not claim real-time notifications unless a working socket
implementation exists. A notification count fetched through a normal
HTTP request is not real-time by itself.

### Q48. How would you add file attachments to tasks?

**Interview answer:**

"I could accept multipart form data through upload middleware such as
Multer, validate file type and size, and store the file in object
storage such as Amazon S3 or a managed file service. The database would
store metadata and the file reference, not necessarily the file binary
itself."

This is a proposed extension unless implemented.

### Q49. What was a challenging issue in the project, and how did you approach it?

**Interview answer framework:**

"One issue I encountered was \[describe the real issue\]. I reproduced
it, inspected \[the relevant frontend request/backend route/database
result\], identified \[the actual cause\], and changed \[the actual
code\]. I verified the fix by \[the test you performed\]."

Use a real example from your development work. Do not memorise a
fabricated debugging story. A genuine issue involving API routing, OTP
verification, task creation, or drag-and-drop behaviour can make a
strong answer if you explain the investigation accurately.

### Q50. What would you improve next?

**Interview answer:**

"After stabilising the existing features, I would prioritise automated
integration tests, stronger authorization tests, rate limiting for
authentication endpoints, production logging, API documentation, and
deployment monitoring. I would choose improvements based on security and
reliability risks rather than adding technologies just to increase the
tech stack."

------------------------------------------------------------------------

## 11. Important corrections to avoid in interviews

  -----------------------------------------------------------------------
  Avoid saying                        Say this instead
  ----------------------------------- -----------------------------------
  "JWT encrypts user data."           "A signed JWT is verifiable but its
                                      payload is not necessarily
                                      encrypted."

  "Mongoose prevents all NoSQL        "I validate inputs and construct
  injection."                         database filters using expected
                                      fields and types."

  "CORS secures my API from           "CORS controls browser cross-origin
  attackers."                         access; API authentication and
                                      authorization are separate."

  "Populate always runs one query     "Mongoose population resolves
  using `$lookup`."                   referenced documents; aggregation
                                      `$lookup` is a separate database
                                      operation."

  "My API is fully secure."           "I implemented specific protections
                                      and can explain their limits and
                                      remaining improvements."

  "I implemented                      Say this only if the dependency,
  Redis/Jest/WebSockets."             code, and working tests are
                                      actually in the project.

  "The admin panel means I have       "RBAC requires server-side
  RBAC."                              permission checks on protected
                                      operations."

  "The app is real-time because it    Explain whether notifications use
  has a notification bell."           polling, normal HTTP requests, or
                                      WebSockets.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 12. Final interview checklist

Before an interview, open your repository and verify each item. Tick it
only after checking the code or testing the behaviour.

-   [ ] I can explain the backend entry point and middleware order.
-   [ ] I can trace one registration request from route to controller to
    database.
-   [ ] I can explain OTP generation, storage, expiry, verification, and
    resend behaviour.
-   [ ] I can explain how passwords are hashed and compared.
-   [ ] I can explain JWT creation, expiry, verification, and request
    handling.
-   [ ] I can show how protected routes identify the current user.
-   [ ] I can show how task ownership is enforced in read, update, and
    delete queries.
-   [ ] I know the actual task and user schema fields.
-   [ ] I know the actual API endpoints and HTTP methods.
-   [ ] I can explain the pagination and date-filter implementation.
-   [ ] I have tested invalid input, missing tokens, expired tokens, and
    unauthorized task access.
-   [ ] I know which features are complete, incomplete, or only planned.
-   [ ] I can run the backend from a clean setup using the README
    instructions.
-   [ ] I have removed secrets and local environment files from Git
    tracking.

## How to use this guide

1.  First, understand the concept. Do not memorise the paragraph word
    for word.
2.  Open the corresponding route, controller, middleware, or model in
    your project.
3.  Explain the implementation using your actual variable names and
    code.
4.  Practise answering the question aloud in 60--90 seconds.
5.  For every answer, prepare one follow-up explanation and one example.

**Interview rule:** If you have not implemented something, say so
directly and explain how you would approach it. A clear, honest answer
is stronger than claiming a feature that an interviewer can disprove
with one follow-up question.
