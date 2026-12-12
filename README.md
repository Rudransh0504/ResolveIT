# ResolveIT – DevOps Incident Management Platform

A MERN-stack incident management platform designed to help teams report, assign, track, and resolve technical incidents through a centralized dashboard.

ResolveIT provides role-based access for administrators, engineers, and reporters, along with incident lifecycle management, comments, activity tracking, and resolution notes.

---

## 1. Features and Functionality

### Authentication and Authorization

- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control for Admin, Engineer, and Reporter.
- Protected API endpoints.

### Incident Management

- Create and report incidents.
- View incidents based on user roles.
- Assign incidents to engineers.
- Update incident priority and status.
- Add resolution notes.
- Track incident progress through its lifecycle.

### Incident Lifecycle

Incidents follow a structured workflow:

`Open → In Progress → Resolved → Closed`

Authorized administrators and assigned engineers can update incidents according to their permissions.

### Dashboard

- Overview of total incidents.
- Status-based incident statistics.
- Priority breakdown.
- Search and filter incidents.
- Sort incidents by creation date.

### Collaboration and Tracking

- Add comments to incidents.
- View incident activity history.
- Track important updates, including incident creation, assignment, and status changes.

---

## 2. Technologies Used

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS v4 |
| UI Components | Lucide React |
| Charts | Recharts |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Security | Helmet, express-rate-limit |
| Development Tools | VS Code, Nodemon, Postman |
| AI Assistance | ChatGPT, Frigga Code0 workflow |

---

## 3. Application Architecture

ResolveIT follows a client-server architecture using the MERN stack.

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Axios API Client]
    C --> D[Express REST API]
    D --> E[Authentication Middleware]
    E --> F[Role-Based Authorization]
    F --> G[Controllers]
    G --> H[Mongoose Models]
    H --> I[(MongoDB Atlas)]

    G --> J[Response]
    J --> C
    C --> B
```

### Architecture Overview

**Frontend**

- React components manage the dashboard, login, incident table, and incident details.
- Axios handles communication with the backend.
- JWT tokens are stored in local storage and attached to authenticated API requests.

**Backend**

- Express.js provides REST API endpoints.
- Controllers contain application logic.
- Middleware handles authentication, authorization, and request validation.
- Mongoose models define database structures.

**Database**

- MongoDB Atlas stores user accounts, incidents, comments, and activity logs.

---

## 4. Project Structure

```text
resolveit/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── App.jsx
│   │   ├── login.jsx
│   │   ├── main.jsx
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── docs/
│   └── screenshots/
│
└── README.md
```

---

## 5. Database Models

| Model | Purpose |
|---|---|
| User | Stores user details, credentials, roles, and account status. |
| Incident | Stores incident information, priority, status, assignment, and resolution details. |
| Comment | Stores comments associated with incidents and their authors. |
| ActivityLog | Maintains a record of important incident-related actions. |

---

## 6. API Endpoints

All endpoints are prefixed with `/api`.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Get authenticated user details |

### Incidents

| Method | Endpoint | Description |
|---|---|---|
| POST | `/incidents` | Create an incident |
| GET | `/incidents` | Retrieve accessible incidents |
| PATCH | `/incidents/:id` | Update incident details |
| PATCH | `/incidents/:id/assign` | Assign an incident to an engineer |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | Retrieve users (Admin only) |
| GET | `/users/engineers` | Retrieve engineers (Admin only) |

### Comments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/comments/:incidentId` | Add a comment |
| GET | `/comments/:incidentId` | Retrieve incident comments |

### Activity History

| Method | Endpoint | Description |
|---|---|---|
| GET | `/activities/:incidentId` | Retrieve incident activity history |

---

## 7. Setup and Installation

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- Git

### Step 1: Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd resolveit
```

### Step 2: Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own configuration.

**Important:** Do not commit your `.env` file or expose your database credentials.

### Step 3: Start the Backend

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### Step 4: Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

### Step 5: Start the Frontend

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

---

## 8. Running the Application

1. Start the backend server.
2. Start the React frontend.
3. Register or log in with an account.
4. Reporters can create incidents and view their reported incidents.
5. Administrators can view incidents and assign them to engineers.
6. Engineers can view assigned incidents and update their progress.
7. Authorized users can add comments and maintain resolution notes.
8. Users can review the incident activity history.

---

## 9. Screenshots and Demo

Application screenshots are maintained in `docs/screenshots/`.

### 1. Login Page

![ResolveIT Login](docs/screenshots/login.png)


### 2. Dashboard

![ResolveIT Dashboard](docs/screenshots/dashboard.png)

### 3. Create Incident

![Create Incident](docs/screenshots/create-incident.png)

### 4. Incident Management

![Incident Management](docs/screenshots/incidents.png)


### 5. Incident Details

![Incident Details](docs/screenshots/incident-details.png)


### 6. Engineer Assignment

![Engineer Assignment](docs/screenshots/assignment.png)


### 7. Resolution Notes

![Resolution Notes](docs/screenshots/resolution.png)


### 8. Activity History

![Activity History](docs/screenshots/activity.png)

---

## 10. Testing and Verification

The following application workflows have been manually tested:

- User registration and login.
- Invalid login credentials.
- Accessing protected routes with and without authentication.
- Role-based authorization for administrators and reporters.
- Incident creation and retrieval.
- Request validation for incident fields.
- Incident assignment by administrators.
- Engineer access to assigned incidents.
- Incident status updates and resolution notes.
- Adding and retrieving incident comments.
- Retrieving incident activity history.
- Frontend production build using `npm run build`.

Postman was used to test backend API endpoints, and the frontend was tested through the local development environment.

---

## 11. AI-Assisted Development Experience – Frigga Code0

AI-assisted development is an important part of the ResolveIT development workflow. AI assistance supports architecture planning, code review, debugging, and implementation improvements while keeping development decisions and verification under developer control.

### Frigga Code0 Workflow

The following are planned Code0 review activities. Their actual responses and outcomes should be recorded after executing them in Frigga Code0.

### Activity 1: Backend Architecture Review

**Objective:** Review the Express backend structure and identify improvements in separation of concerns.

**Code0 Prompt:**

```text
Review the backend architecture of my MERN incident
management application.

Inspect the Express application structure, routes,
controllers, middleware, and Mongoose models.

Identify architectural issues, duplicated logic,
and opportunities to improve maintainability.

Suggest improvements without unnecessarily
rewriting the existing implementation.
```

**Independent Verification:** Compare the suggestions with the existing backend structure and verify that any adopted changes preserve API functionality.

### Activity 2: Authentication and Role-Based Access Review

**Objective:** Review JWT authentication and role-based authorization.

**Code0 Prompt:**

```text
Review the authentication and authorization
implementation in my Express application.

Inspect JWT verification, password hashing,
protected routes, and role-based middleware.

Look for security weaknesses, missing validation,
and possible unauthorized access scenarios.

Suggest practical improvements and explain
how each issue can be tested.
```

**Independent Verification:** Test protected endpoints with valid tokens, missing tokens, and users with different roles using Postman.

### Activity 3: Incident Lifecycle and Assignment Review

**Objective:** Check incident status transitions and assignment permissions.

**Code0 Prompt:**

```text
Review my incident management controller.

Inspect incident creation, status updates,
engineer assignment, and resolution handling.

Check whether the allowed status transitions
are enforced correctly and whether users can
modify only the incidents permitted by their roles.

Identify edge cases and recommend test scenarios.
```

**Independent Verification:** Test incident creation, assignment, status transitions, and unauthorized update attempts.

### Activity 4: React Frontend and API Integration Review

**Objective:** Review frontend API integration and component state management.

**Code0 Prompt:**

```text
Review my React incident management dashboard.

Inspect API calls, Axios configuration,
loading states, error handling, and component state.

Look for unnecessary requests, state synchronization
issues, and potential UI bugs.

Recommend focused changes while preserving
the existing dashboard design and functionality.
```

**Independent Verification:** Run the application and test login, incident retrieval, assignment, status updates, and dashboard refresh behavior.

### Activity 5: Debugging and Error Handling Review

**Objective:** Identify potential runtime issues and improve error handling.

**Code0 Prompt:**

```text
Analyze my MERN application for potential
runtime errors and weak error handling.

Review backend API responses, frontend API error
handling, validation failures, and database errors.

Identify reproducible issues and suggest fixes.
Explain how I can independently verify each fix.
```

**Independent Verification:** Reproduce relevant errors, apply selected fixes, and retest the affected API endpoints and frontend workflows.

### AI Usage and Developer Responsibility

AI assistance is intended to accelerate development and improve code quality, not replace independent implementation or verification.

For each Code0 activity, the development record should include:

- The actual prompt submitted.
- The relevant Code0 suggestions or generated output.
- The changes accepted or rejected by the developer.
- How the proposed changes were independently verified.
- The final outcome.

Only activities actually performed using Code0 should be marked as completed.

---

## 12. Future Improvements

Potential improvements for future versions include:

- Real-time incident notifications.
- Email notifications for incident assignments and status changes.
- Advanced dashboard analytics.
- Incident escalation and SLA tracking.
- Automated backend testing.
- Deployment using cloud hosting.
- Enhanced audit logs and reporting.

---

