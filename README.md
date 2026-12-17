# ReleaseRadar 
### Intelligent Deployment Risk Analyzer

ReleaseRadar is a MERN-stack web application designed to monitor software releases, manage project dependencies, track test results, and identify potential deployment risks.

##  Features

- **Dashboard:** Overview of projects and deployment activity.
- **Project Management:** Create, view, update and delete projects.
- **Service Management:** Manage application services.
- **Dependency Tracking:** Monitor relationships between services.
- **Release Management:** Track software releases and deployment status.
- **Test Results:** Record and monitor test outcomes.
- **Risk Analysis:** Identify potential deployment risks.
- **Reports:** Generate printable project and release reports.
- **Authentication:** Secure login and registration using JWT.
- **Role-Based Access Control:** Admin and Viewer permissions.
- **Theme Support:** Dark and light modes.

##  Tech Stack

**Frontend**
- React
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- JWT Authentication
- bcryptjs

**Database**
- MongoDB
- Mongoose

## 👥 User Roles

| Feature | Admin | Viewer |
|---|---|---|
| View dashboard | ✓ | ✓ |
| View projects and releases | ✓ | ✓ |
| View risk analysis and reports | ✓ | ✓ |
| Create records | ✓ | ✗ |
| Edit records | ✓ | ✗ |
| Delete records | ✓ | ✗ |

##  Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ReleaseRadar
```

### 2. Backend setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
ADMIN_NAME=Admin
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Start the backend:

```bash
npm run dev
```

### 3. Create the Admin account

Open another terminal:

```bash
cd server
node createAdmin.js
```

### 4. Frontend setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

##  Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected API routes require a valid token.
- Role-based authorization restricts write operations to Admin users.
- Viewer accounts have read-only access.

##  Project Structure

```text
ReleaseRadar/
├── client/
│   └── src/
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
└── README.md
```

##  Project Objective

To provide a centralized platform for monitoring software deployment readiness, managing dependencies, tracking test outcomes, and identifying release risks before deployment.

---

**ReleaseRadar — Monitor. Analyze. Deploy with Confidence.**

## 📸 Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Project Management
![Projects](screenshots/projects.png)

### Risk Analysis
![Risk Analysis](screenshots/risk-analysis.png)

### Reports
![Reports](screenshots/reports.png)