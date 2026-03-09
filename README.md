# Project Management and Task Tracking System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application for managing projects and tasks with role-based access control.

## Features

- **User Authentication**: Secure JWT-based authentication with login/register
- **Role-Based Access Control**: Admin and Team Member roles
- **Project Management**: Create, edit, delete projects with team assignment
- **Task Management**: Create, edit, delete tasks with status tracking
- **Priority Levels**: High, Medium, Low priority for tasks
- **Dashboard**: Visual statistics with charts and progress bars
- **Responsive UI**: Works on desktop and mobile devices

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React.js
- Material-UI for components
- Axios for API calls
- Recharts for data visualization
- React Router for navigation

## Project Structure

```
project-management/
├── server/                 # Backend
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/        # Auth middleware
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   ├── server.js          # Main server file
│   └── package.json
├── client/                 # Frontend
│   ├── public/            # Public assets
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/      # Auth context
│   │   ├── pages/        # Page components
│   │   ├── services/      # API services
│   │   ├── App.js        # Main app component
│   │   └── index.js      # Entry point
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation & Setup

### 1. Clone the Repository

```bash
cd "c:/Users/Admin/Desktop/RISE intern project"
```

### 2. Backend Setup

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/project_management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
```

**Note**: Make sure MongoDB is running on your system before starting the server.

### 4. Frontend Setup

Open a new terminal and navigate to the client directory:

```bash
cd client
npm install
```

## Running the Application

### Start MongoDB

Make sure MongoDB is running. If you have MongoDB installed locally:

```bash
# Windows
net start MongoDB

# Or use MongoDB Compass or any MongoDB client
```

### Start Backend Server

In the `server` directory:

```bash
npm start
```

The server will run on http://localhost:5000

### Start Frontend Development Server

In the `client` directory:

```bash
npm start
```

The application will open on http://localhost:3000

## Default Users

After starting the application, register new users through the UI. 

- **Admin users** can create projects, assign team members, and manage all tasks
- **Team members** can view assigned projects and update their task status

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/user` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create project (Admin)
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project (Admin)
- `DELETE /api/projects/:id` - Delete project (Admin)
- `GET /api/projects/stats` - Get project statistics

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create task (Admin)
- `GET /api/tasks/:id` - Get task by ID
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (Admin)
- `PUT /api/tasks/:id/status` - Update task status
- `GET /api/tasks/my-tasks` - Get current user's tasks

### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user (Admin)
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin)

## Database Schemas

### Users
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['admin', 'team_member']),
  createdAt: Date
}
```

### Projects
```javascript
{
  title: String,
  description: String,
  teamMembers: [ObjectId] (ref: Users),
  startDate: Date,
  deadline: Date,
  createdBy: ObjectId (ref: Users),
  createdAt: Date
}
```

### Tasks
```javascript
{
  title: String,
  description: String,
  projectId: ObjectId (ref: Projects),
  assignedTo: ObjectId (ref: Users),
  priority: String (enum: ['', 'Low']),
High', 'Medium  status: String (enum: ['Pending', 'In Progress', 'Completed']),
  deadline: Date,
  createdAt: Date
}
```

## Development

### Running in Development Mode

Backend:
```bash
cd server
npm run dev
```

Frontend:
```bash
cd client
npm start
```

### Building for Production

Frontend:
```bash
cd client
npm run build
```

## Troubleshooting

1. **MongoDB Connection Error**: Ensure MongoDB is running and the connection string is correct
2. **Port Already in Use**: Change the PORT in `.env` or stop the conflicting process
3. **CORS Errors**: The backend is configured to allow requests from the frontend
4. **JWT Token Issues**: Make sure the JWT_SECRET is consistent between sessions

## License

MIT License

