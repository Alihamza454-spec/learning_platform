import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import EnrollModal from '../components/EnrollModal';
import { useState } from 'react';

const Dashboard = () => {
  const { stats, courses, students, loading, fetchStats, fetchCourses, fetchStudents } = useApp();
  const [showEnroll, setShowEnroll] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchCourses({ limit: 5, sort: '-createdAt' });
    fetchStudents({ limit: 5, sort: '-createdAt' });
  }, []);

  const STAT_CARDS = [
    { label: 'Total Courses', value: stats.courses?.totalCourses ?? '—', icon: '📚', color: 'purple' },
    { label: 'Total Students', value: stats.students?.totalStudents ?? '—', icon: '👥', color: 'gold' },
    { label: 'Total Enrollments', value: stats.students?.totalEnrollments ?? '—', icon: '🎓', color: 'emerald' },
    { label: 'Completions', value: stats.students?.completedEnrollments ?? '—', icon: '🏆', color: 'rose' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome to <span>LearnSphere</span></h1>
          <p className="page-subtitle">Manage your courses, students, and enrollments</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => setShowEnroll(true)}>
          🎓 Quick Enroll
        </button>
      </div>

      <div className="stats-grid">
        {STAT_CARDS.map(({ label, value, icon, color }) => (
          <div key={label} className={`stat-card ${color}`}>
            <div className={`stat-icon`}>{icon}</div>
            <div className="stat-info">
              <div className="stat-value">{loading.stats ? '...' : value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="section-title">
            📚 Recent Courses
            <Link to="/courses" style={{ fontSize: '0.8rem', color: 'var(--accent-light)', marginLeft: 'auto', textDecoration: 'none' }}>View all →</Link>
          </div>
          {loading.courses ? (
            <div className="loading-wrap"><div className="spinner" /></div>
          ) : courses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <div className="empty-title">No courses yet</div>
              <Link to="/courses" className="btn btn-primary btn-sm">Add First Course</Link>
            </div>
          ) : (
            <div className="recent-list">
              {courses.map(c => (
                <Link key={c._id} to={`/courses/${c._id}`} style={{ textDecoration: 'none' }}>
                  <div className="recent-item">
                    <div className="recent-item-icon" style={{ background: 'var(--accent-dim)' }}>📖</div>
                    <div className="recent-item-info">
                      <div className="recent-item-name">{c.title}</div>
                      <div className="recent-item-sub">{c.instructor} · {c.category}</div>
                    </div>
                    <span className="badge badge-beginner" style={{ fontSize: '0.7rem' }}>
                      {c.price === 0 ? 'Free' : `$${c.price}`}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title">
            👥 Recent Students
            <Link to="/students" style={{ fontSize: '0.8rem', color: 'var(--accent-light)', marginLeft: 'auto', textDecoration: 'none' }}>View all →</Link>
          </div>
          {loading.students ? (
            <div className="loading-wrap"><div className="spinner" /></div>
          ) : students.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <div className="empty-title">No students yet</div>
              <Link to="/students" className="btn btn-primary btn-sm">Add First Student</Link>
            </div>
          ) : (
            <div className="recent-list">
              {students.map(s => (
                <Link key={s._id} to={`/students/${s._id}`} style={{ textDecoration: 'none' }}>
                  <div className="recent-item">
                    <div className="recent-item-icon" style={{
                      background: 'linear-gradient(135deg, var(--accent), #8b5cf6)',
                      color: 'white', fontWeight: 700
                    }}>
                      {s.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="recent-item-info">
                      <div className="recent-item-name">{s.name}</div>
                      <div className="recent-item-sub">{s.email}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {showEnroll && <EnrollModal onClose={(refresh) => { setShowEnroll(false); if (refresh) { fetchStats(); } }} />}
    </div>
  );
};

export default Dashboard;
