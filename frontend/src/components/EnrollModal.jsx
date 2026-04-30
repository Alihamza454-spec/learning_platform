import React, { useState, useEffect } from 'react';
import { studentAPI, courseAPI } from '../services/api';
import toast from 'react-hot-toast';

const EnrollModal = ({ onClose, preSelectedStudent, preSelectedCourse }) => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(preSelectedStudent?._id || '');
  const [selectedCourse, setSelectedCourse] = useState(preSelectedCourse?._id || '');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, cRes] = await Promise.all([
          studentAPI.getAll({ limit: 100 }),
          courseAPI.getAll({ limit: 100 }),
        ]);
        setStudents(sRes.data);
        setCourses(cRes.data);
      } catch (e) {
        toast.error('Failed to load data');
      } finally {
        setFetching(false);
      }
    };
    load();
  }, []);

  const handleEnroll = async () => {
    if (!selectedStudent || !selectedCourse) {
      toast.error('Please select both a student and a course');
      return;
    }
    setLoading(true);
    try {
      const res = await studentAPI.enroll(selectedStudent, selectedCourse);
      toast.success(res.message || 'Enrolled successfully!');
      onClose(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">🎓 Enroll Student</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {fetching ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : (
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Select Student</label>
              <select
                className="form-select"
                value={selectedStudent}
                onChange={e => setSelectedStudent(e.target.value)}
                disabled={!!preSelectedStudent}
              >
                <option value="">— Choose a student —</option>
                {students.map(s => (
                  <option key={s._id} value={s._id}>{s.name} ({s.email})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Select Course</label>
              <select
                className="form-select"
                value={selectedCourse}
                onChange={e => setSelectedCourse(e.target.value)}
                disabled={!!preSelectedCourse}
              >
                <option value="">— Choose a course —</option>
                {courses.map(c => (
                  <option key={c._id} value={c._id}>{c.title} — {c.instructor}</option>
                ))}
              </select>
            </div>
            {selectedStudent && selectedCourse && (
              <div style={{ padding: '1rem', background: 'var(--accent-dim)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  📋 Enrolling <strong style={{ color: 'var(--accent-light)' }}>
                    {students.find(s => s._id === selectedStudent)?.name}
                  </strong> in <strong style={{ color: 'var(--accent-light)' }}>
                    {courses.find(c => c._id === selectedCourse)?.title}
                  </strong>
                </p>
              </div>
            )}
            <div className="form-actions">
              <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button className="btn btn-primary" onClick={handleEnroll} disabled={loading || !selectedStudent || !selectedCourse}>
                {loading ? '⏳ Enrolling...' : '✅ Confirm Enrollment'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnrollModal;
