# 🎓 LearnSphere — MERN Online Learning Platform

A full-stack online learning platform built with **MongoDB, Express, React, and Node.js**. Students can enroll in multiple courses, track progress, and manage their learning journey.

---

## 📁 Project Structure

```
learning-platform/
├── backend/                   # Node.js + Express API
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── errorHandler.js    # Global error handler
│   ├── models/
│   │   ├── Course.js          # Course schema (with enrolledStudents ref)
│   │   └── Student.js         # Student schema (with enrollments subdocs)
│   ├── routes/
│   │   ├── courses.js         # Course RESTful API
│   │   └── students.js        # Student RESTful API
│   ├── seed.js                # Sample data seeder
│   ├── server.js              # Express app entry point
│   └── package.json
│
└── frontend/                  # React SPA
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Navbar.jsx
        │   ├── CourseCard.jsx
        │   ├── CourseModal.jsx    # Create/Edit course form
        │   ├── StudentModal.jsx   # Create/Edit student form
        │   └── EnrollModal.jsx    # Enrollment form
        ├── context/
        │   └── AppContext.jsx     # Global state management
        ├── pages/
        │   ├── Dashboard.jsx      # Stats overview
        │   ├── CoursesPage.jsx    # Course listing + CRUD
        │   ├── CourseDetailPage.jsx
        │   ├── StudentsPage.jsx   # Student listing + CRUD
        │   └── StudentDetailPage.jsx
        ├── services/
        │   └── api.js             # Axios API client
        ├── App.jsx
        ├── index.js
        └── styles.css
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally or MongoDB Atlas URI

---

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
npm run dev        # Starts on http://localhost:5000
```

#### Seed sample data (optional)
```bash
node seed.js
```

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start          # Starts on http://localhost:3000
```

---

## 🔌 REST API Reference

### Courses `/api/courses`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | List all courses (filter: `category`, `level`, `search`, `page`, `limit`) |
| GET | `/api/courses/:id` | Get course by ID (includes enrolled students) |
| POST | `/api/courses` | Create a new course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |
| GET | `/api/courses/:id/students` | Get students enrolled in a course |
| GET | `/api/courses/stats/overview` | Get course statistics |

### Students `/api/students`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | List all students (filter: `search`, `page`, `limit`) |
| GET | `/api/students/:id` | Get student by ID (with enrollments populated) |
| POST | `/api/students` | Register a new student |
| PUT | `/api/students/:id` | Update student info |
| DELETE | `/api/students/:id` | Delete student (auto-unenrolls from courses) |
| POST | `/api/students/:id/enroll/:courseId` | Enroll student in a course |
| DELETE | `/api/students/:id/unenroll/:courseId` | Unenroll student from course |
| PATCH | `/api/students/:id/progress/:courseId` | Update course progress (0–100) |
| GET | `/api/students/:id/courses` | Get all enrolled courses for student |
| GET | `/api/students/stats/overview` | Get student statistics |

---

## 🗃️ Data Models

### Course
```js
{
  title, description, instructor,
  category,      // enum: Web Development, Data Science, etc.
  level,         // Beginner | Intermediate | Advanced
  duration,      // hours
  price,         // 0 = Free
  tags,          // string[]
  enrolledStudents: [ObjectId → Student],
  rating, totalLessons, isPublished
}
```

### Student
```js
{
  name, email, phone, bio,
  enrollments: [{
    course: ObjectId → Course,
    progress: 0-100,
    status: active | completed | dropped,
    enrolledAt, completedAt
  }]
}
```

---

## ✨ Features

- **Dashboard** — Overview stats: total courses, students, enrollments, completions
- **Courses** — Full CRUD, category/level filtering, search, pagination
- **Students** — Full CRUD, search, pagination
- **Enrollment** — Enroll/unenroll students from courses via modal
- **Progress Tracking** — Update and visualize course completion progress
- **Detail Pages** — Course detail shows enrolled students; Student detail shows all courses with progress bars
- **Responsive Design** — Works on mobile and desktop

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Database | MongoDB + Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React 18, React Router v6 |
| HTTP Client | Axios |
| Notifications | react-hot-toast |
| State | React Context API |
| Styling | Custom CSS (dark theme) |
