const mongoose = require('mongoose');
const Course = require('./models/Course');
const Student = require('./models/Student');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/learning_platform';

const courses = [
  { title: 'Complete React Developer 2024', description: 'Master React from scratch to advanced concepts including hooks, context, Redux, and more. Build real-world projects.', instructor: 'Sarah Johnson', category: 'Web Development', level: 'Intermediate', duration: 42, price: 89, rating: 4.8, totalLessons: 156, tags: ['react', 'javascript', 'frontend'] },
  { title: 'Python for Data Science', description: 'Learn Python programming for data analysis, visualization, and machine learning with real datasets.', instructor: 'Dr. Michael Chen', category: 'Data Science', level: 'Beginner', duration: 35, price: 79, rating: 4.7, totalLessons: 120, tags: ['python', 'data-science', 'pandas'] },
  { title: 'Flutter Mobile Development', description: 'Build beautiful cross-platform mobile apps with Flutter and Dart. Deploy to iOS and Android.', instructor: 'Alex Rivera', category: 'Mobile Development', level: 'Intermediate', duration: 28, price: 69, rating: 4.6, totalLessons: 98, tags: ['flutter', 'dart', 'mobile'] },
  { title: 'Docker & Kubernetes Mastery', description: 'Containerize applications and orchestrate them with Kubernetes. Essential DevOps skills for modern development.', instructor: 'Emma Wilson', category: 'DevOps', level: 'Advanced', duration: 30, price: 99, rating: 4.9, totalLessons: 112, tags: ['docker', 'kubernetes', 'devops'] },
  { title: 'UI/UX Design Fundamentals', description: 'Learn the principles of great design including typography, color theory, wireframing, and Figma.', instructor: 'Priya Sharma', category: 'Design', level: 'Beginner', duration: 20, price: 0, rating: 4.5, totalLessons: 72, tags: ['design', 'figma', 'ui-ux'] },
  { title: 'Node.js Backend Development', description: 'Build scalable REST APIs and web services with Node.js, Express, and MongoDB.', instructor: 'James O\'Brien', category: 'Web Development', level: 'Intermediate', duration: 38, price: 85, rating: 4.7, totalLessons: 135, tags: ['nodejs', 'express', 'backend'] },
];

const students = [
  { name: 'Alice Thompson', email: 'alice@example.com', phone: '+1-555-0101', bio: 'Passionate about web development and always eager to learn new technologies.' },
  { name: 'Bob Martinez', email: 'bob@example.com', phone: '+1-555-0102', bio: 'Data enthusiast with a background in statistics.' },
  { name: 'Carol White', email: 'carol@example.com', phone: '+1-555-0103', bio: 'Mobile developer looking to expand skills into cross-platform development.' },
  { name: 'David Kim', email: 'david@example.com', phone: '+1-555-0104', bio: 'DevOps engineer transitioning to full-stack development.' },
  { name: 'Eve Patel', email: 'eve@example.com', phone: '+1-555-0105', bio: 'Designer with a passion for creating beautiful user experiences.' },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Course.deleteMany({});
    await Student.deleteMany({});
    console.log('🗑  Cleared existing data');

    // Insert courses
    const createdCourses = await Course.insertMany(courses);
    console.log(`📚 Created ${createdCourses.length} courses`);

    // Insert students with some enrollments
    for (let i = 0; i < students.length; i++) {
      const student = new Student(students[i]);
      // Enroll each student in 2 courses
      const coursesToEnroll = createdCourses.slice(i % 3, (i % 3) + 2);
      for (const course of coursesToEnroll) {
        student.enrollments.push({ course: course._id, progress: Math.floor(Math.random() * 80) });
        course.enrolledStudents.push(student._id);
        await course.save();
      }
      await student.save();
    }
    console.log(`👥 Created ${students.length} students with enrollments`);
    console.log('✨ Seed complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
