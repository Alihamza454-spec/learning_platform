import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseAPI } from '../services/api';
import CourseModal from '../components/CourseModal';
import EnrollModal from '../components/EnrollModal';
import toast from 'react-hot-toast';

const CATEGORY_ICONS = {
  'Web Development': '🌐', 'Data Science': '📊', 'Mobile Development': '📱',
  'DevOps': '⚙️', 'Design': '🎨', 'Other': '📦',
};
const CATEGORY_CLASSES = {
  'Web Development': 'cat-web', 'Data Science': 'cat-data', 'Mobile Development': 'cat-mobile',
  'DevOps': 'cat-devops', 'Design': 'cat-design', 'Other': 'cat-other',
};

const CourseDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('info');
  const [showEdit, setShowEdit] = useState(false);
  const [showEnroll, setShowEnroll] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await courseAPI.getById(id);
      setCourse(res.data);
    } catch (err) {
      toast.error('Course not found');
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${course.title}"?`)) return;
    try {
      await courseAPI.delete(id);
      toast.success('Course deleted');
      navigate('/courses');
    } catch (err) { toast.error(err.message); }
  };

  const handleSave = async (data) => {
    try {
      await courseAPI.update(id, data);
      toast.success('Course updated!');
      setShowEdit(false);
      load();
    } catch (err) { toast.error(err.message); throw err; }
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (!course) return null;

  const icon = CATEGORY_ICONS[course.category] || '📦';
  const catClass = CATEGORY_CLASSES[course.category] || 'cat-other';

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/courses')}>← Back to Courses</button>
      </div>

      <div className="detail-header">
        <div className={`detail-thumbnail ${catClass}`}>{icon}</div>
        <div className="detail-info">
          <span className="course-category">{course.category}</span>
          <h1 className="detail-title">{course.title}</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>by {course.instructor}</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <span className={`badge badge-${course.level?.toLowerCase()}`}>{course.level}</span>
            <span className="meta-tag">⏱ {course.duration} hours</span>
            {course.totalLessons > 0 && <span className="meta-tag">📝 {course.totalLessons} lessons</span>}
            {course.rating > 0 && <span className="meta-tag">⭐ {course.rating}</span>}
            <span className="meta-tag">👤 {course.enrolledStudents?.length ?? 0} enrolled</span>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: course.price === 0 ? 'var(--emerald)' : 'var(--gold)' }}>
            {course.price === 0 ? 'Free' : `$${course.price}`}
          </div>
        </div>
        <div className="detail-actions">
          <button className="btn btn-primary" onClick={() => setShowEnroll(true)}>🎓 Enroll Student</button>
          <button className="btn btn-secondary" onClick={() => setShowEdit(true)}>✏️ Edit</button>
          <button className="btn btn-danger" onClick={handleDelete}>🗑 Delete</button>
        </div>
      </div>

      <div className="tabs">
        {['info', 'students'].map(t => (
          <button key={t} className={`tab-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t === 'info' ? '📋 Info' : `👥 Students (${course.enrolledStudents?.length ?? 0})`}
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div className="card">
            <div className="section-title">📖 Description</div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{course.description}</p>
          </div>
          {course.tags?.length > 0 && (
            <div className="card">
              <div className="section-title">🏷️ Tags</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {course.tags.map(t => (
                  <span key={t} style={{ padding: '4px 12px', borderRadius: 20, background: 'var(--accent-dim)', color: 'var(--accent-light)', fontSize: '0.82rem' }}>{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'students' && (
        <div className="card">
          <div className="section-title">👥 Enrolled Students</div>
          {!course.enrolledStudents?.length ? (
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <div className="empty-title">No students enrolled yet</div>
              <button className="btn btn-primary btn-sm" onClick={() => setShowEnroll(true)}>Enroll First Student</button>
            </div>
          ) : (
            <div className="students-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
              {course.enrolledStudents.map(s => (
                <div key={s._id} className="student-card" onClick={() => navigate(`/students/${s._id}`)}>
                  <div className="student-top">
                    <div className="student-avatar">{s.name?.charAt(0).toUpperCase()}</div>
                    <div className="student-info">
                      <div className="student-name">{s.name}</div>
                      <div className="student-email">{s.email}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showEdit && <CourseModal course={course} onClose={() => setShowEdit(false)} onSave={handleSave} />}
      {showEnroll && <EnrollModal preSelectedCourse={course} onClose={(r) => { setShowEnroll(false); if (r) load(); }} />}
    </div>
  );
};

export default CourseDetailPage;
