import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentAPI } from '../services/api';
import StudentModal from '../components/StudentModal';
import EnrollModal from '../components/EnrollModal';
import toast from 'react-hot-toast';

const ProgressBar = ({ value }) => {
  const cls = value >= 75 ? 'high' : value >= 40 ? 'mid' : 'low';
  return (
    <div>
      <div className="progress-label">
        <span>Progress</span>
        <span>{value}%</span>
      </div>
      <div className="progress-bar-wrap">
        <div className="progress-bar" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
};

const StudentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [showEnroll, setShowEnroll] = useState(false);
  const [updatingProgress, setUpdatingProgress] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await studentAPI.getById(id);
      setStudent(res.data);
    } catch (err) {
      toast.error('Student not found');
      navigate('/students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleSave = async (data) => {
    try {
      await studentAPI.update(id, data);
      toast.success('Student updated!');
      setShowEdit(false);
      load();
    } catch (err) { toast.error(err.message); throw err; }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${student.name}"?`)) return;
    try {
      await studentAPI.delete(id);
      toast.success('Student deleted');
      navigate('/students');
    } catch (err) { toast.error(err.message); }
  };

  const handleUnenroll = async (courseId, courseTitle) => {
    if (!window.confirm(`Unenroll from "${courseTitle}"?`)) return;
    try {
      await studentAPI.unenroll(id, courseId);
      toast.success('Unenrolled successfully');
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleProgressUpdate = async (courseId, current) => {
    const newProgress = window.prompt(`Update progress (0-100):\nCurrent: ${current}%`, current);
    if (newProgress === null) return;
    const val = parseInt(newProgress);
    if (isNaN(val) || val < 0 || val > 100) { toast.error('Enter a value between 0 and 100'); return; }
    setUpdatingProgress(courseId);
    try {
      await studentAPI.updateProgress(id, courseId, val);
      toast.success('Progress updated!');
      load();
    } catch (err) { toast.error(err.message); }
    finally { setUpdatingProgress(null); }
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (!student) return null;

  const activeEnrollments = student.enrollments?.filter(e => e.status !== 'dropped') || [];
  const completed = activeEnrollments.filter(e => e.status === 'completed').length;

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/students')}>← Back to Students</button>
      </div>

      <div className="detail-header">
        <div style={{
          width: 100, height: 100, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--accent), #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2.5rem', fontWeight: 700, color: 'white',
          boxShadow: '0 0 30px rgba(99, 102, 241, 0.4)',
        }}>
          {student.name.charAt(0).toUpperCase()}
        </div>

        <div className="detail-info">
          <h1 className="detail-title">{student.name}</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '0.8rem' }}>✉️ {student.email}</p>
          {student.phone && <p style={{ color: 'var(--text-muted)', marginBottom: '0.8rem' }}>📞 {student.phone}</p>}
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-light)' }}>{activeEnrollments.length}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Enrolled</div>
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--emerald)' }}>{completed}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Completed</div>
            </div>
          </div>
          {student.bio && (
            <p style={{ marginTop: '0.8rem', color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 400 }}>{student.bio}</p>
          )}
        </div>

        <div className="detail-actions">
          <button className="btn btn-primary" onClick={() => setShowEnroll(true)}>🎓 Enroll in Course</button>
          <button className="btn btn-secondary" onClick={() => setShowEdit(true)}>✏️ Edit</button>
          <button className="btn btn-danger" onClick={handleDelete}>🗑 Delete</button>
        </div>
      </div>

      <div className="card">
        <div className="section-title">
          📚 Enrolled Courses
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginLeft: 'auto', fontFamily: 'Outfit' }}>
            {activeEnrollments.length} courses
          </span>
        </div>
        {activeEnrollments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎒</div>
            <div className="empty-title">Not enrolled in any courses</div>
            <p className="empty-desc">Enroll this student in a course to get started</p>
            <button className="btn btn-primary btn-sm" onClick={() => setShowEnroll(true)}>🎓 Enroll Now</button>
          </div>
        ) : (
          <div className="enrolled-list">
            {activeEnrollments.map(e => {
              const course = e.course;
              if (!course) return null;
              const progress = e.progress || 0;
              const barCls = progress >= 75 ? 'high' : progress >= 40 ? 'mid' : 'low';
              return (
                <div key={e._id} className="enrolled-item">
                  <div className="enrolled-item-info">
                    <div className="enrolled-item-title"
                      onClick={() => navigate(`/courses/${course._id}`)}
                      style={{ cursor: 'pointer', textDecoration: 'underline dotted' }}>
                      {course.title}
                    </div>
                    <div className="enrolled-item-meta">
                      {course.instructor} · {course.category} · {course.level}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <span className={`badge badge-${e.status === 'completed' ? 'beginner' : 'intermediate'}`} style={{ fontSize: '0.7rem' }}>
                        {e.status === 'completed' ? '✅ Completed' : '🔄 In Progress'}
                      </span>
                    </div>
                  </div>
                  <div className="enrolled-item-progress">
                    <div className="progress-label">
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Progress</span>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.78rem' }}>{progress}%</span>
                    </div>
                    <div className="progress-bar-wrap">
                      <div className={`progress-bar ${barCls}`} style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      disabled={updatingProgress === course._id}
                      onClick={() => handleProgressUpdate(course._id, progress)}
                    >
                      {updatingProgress === course._id ? '...' : '📊 Update'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleUnenroll(course._id, course.title)}>
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showEdit && <StudentModal student={student} onClose={() => setShowEdit(false)} onSave={handleSave} />}
      {showEnroll && <EnrollModal preSelectedStudent={student} onClose={(r) => { setShowEnroll(false); if (r) load(); }} />}
    </div>
  );
};

export default StudentDetailPage;
