const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Course = require('../models/Course');

// GET /api/students - Get all students
router.get('/', async (req, res) => {
  try {
    const { search, page = 1, limit = 12, sort = '-createdAt' } = req.query;
    const query = { isActive: true };

    if (search) query.$text = { $search: search };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-enrollments');

    res.json({
      success: true,
      data: students,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/students/:id - Get single student with enrollments
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('enrollments.course', 'title instructor category level duration thumbnail price');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/students - Create a new student
router.post('/', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json({ success: true, data: student, message: 'Student registered successfully' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/students/:id - Update a student
router.put('/:id', async (req, res) => {
  try {
    // Don't allow enrollments array direct update through this route
    delete req.body.enrollments;

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student, message: 'Student updated successfully' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/students/:id - Delete a student
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    // Remove student from all course enrollments
    await Course.updateMany(
      { enrolledStudents: req.params.id },
      { $pull: { enrolledStudents: req.params.id } }
    );
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/students/:id/enroll/:courseId - Enroll student in a course
router.post('/:id/enroll/:courseId', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    // Check if already enrolled
    const alreadyEnrolled = student.enrollments.some(
      e => e.course.toString() === req.params.courseId
    );
    if (alreadyEnrolled) {
      return res.status(400).json({ success: false, message: 'Student already enrolled in this course' });
    }

    // Add enrollment to student
    student.enrollments.push({ course: req.params.courseId });
    await student.save();

    // Add student to course
    if (!course.enrolledStudents.includes(req.params.id)) {
      course.enrolledStudents.push(req.params.id);
      await course.save();
    }

    const updatedStudent = await Student.findById(req.params.id)
      .populate('enrollments.course', 'title instructor category level duration thumbnail price');

    res.json({ success: true, data: updatedStudent, message: `Successfully enrolled in "${course.title}"` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/students/:id/unenroll/:courseId - Unenroll student from a course
router.delete('/:id/unenroll/:courseId', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    // Remove enrollment from student
    student.enrollments = student.enrollments.filter(
      e => e.course.toString() !== req.params.courseId
    );
    await student.save();

    // Remove student from course
    course.enrolledStudents = course.enrolledStudents.filter(
      s => s.toString() !== req.params.id
    );
    await course.save();

    res.json({ success: true, message: `Successfully unenrolled from "${course.title}"` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/students/:id/progress/:courseId - Update course progress
router.patch('/:id/progress/:courseId', async (req, res) => {
  try {
    const { progress } = req.body;
    if (progress === undefined || progress < 0 || progress > 100) {
      return res.status(400).json({ success: false, message: 'Progress must be between 0 and 100' });
    }

    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const enrollment = student.enrollments.find(
      e => e.course.toString() === req.params.courseId
    );
    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    enrollment.progress = progress;
    if (progress === 100) {
      enrollment.status = 'completed';
      enrollment.completedAt = new Date();
    }
    await student.save();

    res.json({ success: true, data: enrollment, message: 'Progress updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/students/:id/courses - Get all enrolled courses for a student
router.get('/:id/courses', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('enrollments.course', 'title instructor category level duration thumbnail price rating');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const enrolledCourses = student.enrollments.map(e => ({
      ...e.course.toObject(),
      enrollmentId: e._id,
      progress: e.progress,
      status: e.status,
      enrolledAt: e.enrolledAt,
      completedAt: e.completedAt
    }));

    res.json({ success: true, data: enrolledCourses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/students/stats/overview
router.get('/stats/overview', async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments({ isActive: true });
    const totalEnrollments = await Student.aggregate([
      { $project: { enrollmentCount: { $size: '$enrollments' } } },
      { $group: { _id: null, total: { $sum: '$enrollmentCount' } } }
    ]);
    const completedEnrollments = await Student.aggregate([
      { $unwind: '$enrollments' },
      { $match: { 'enrollments.status': 'completed' } },
      { $count: 'total' }
    ]);

    res.json({
      success: true,
      data: {
        totalStudents,
        totalEnrollments: totalEnrollments[0]?.total || 0,
        completedEnrollments: completedEnrollments[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
