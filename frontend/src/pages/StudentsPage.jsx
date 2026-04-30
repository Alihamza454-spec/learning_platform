import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { studentAPI } from '../services/api';
import StudentModal from '../components/StudentModal';
import EnrollModal from '../components/EnrollModal';
import toast from 'react-hot-toast';

const StudentsPage = () => {
  const { students, loading, pagination, fetchStudents } = useApp();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [showEnroll, setShowEnroll] = useState(false);
  const [enrollTarget, setEnrollTarget] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    const params = { page, limit: 12 };
    if (search) params.search = search;
    fetchStudents(params);
  }, [page, search, fetchStudents]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data) => {
    try {
      if (editStudent) {
        await studentAPI.update(editStudent._id, data);
        toast.success('Student updated!');
      } else {
        await studentAPI.create(data);
        toast.success('Student registered!');
      }
      setShowModal(false); setEditStudent(null);
      load();
    } catch (err) { toast.error(err.message); throw err; }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Remove "${student.name}"? This will unenroll them from all courses.`)) return;
    try {
      await studentAPI.delete(student._id);
      toast.success('Student removed');
      load();
    } catch (err) { toast.error(err.message); }
  };

  const totalPages = pagination.students?.pages || 1;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">👥 <span>Students</span></h1>
          <p className="page-subtitle">{pagination.students?.total ?? 0} registered students</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => { setEnrollTarget(null); setShowEnroll(true); }}>🎓 Enroll</button>
          <button className="btn btn-primary" onClick={() => { setEditStudent(null); setShowModal(true); }}>➕ Add Student</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {loading.students ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : students.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <div className="empty-title">No students found</div>
          <p className="empty-desc">Add your first student to get started</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>➕ Add Student</button>
        </div>
      ) : (
        <>
          <div className="students-grid">
            {students.map(s => (
              <div key={s._id} className="student-card">
                <div className="student-top" onClick={() => navigate(`/students/${s._id}`)}>
                  <div className="student-avatar">{s.name.charAt(0).toUpperCase()}</div>
                  <div className="student-info">
                    <div className="student-name">{s.name}</div>
                    <div className="student-email">{s.email}</div>
                  </div>
                </div>
                {s.phone && <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>📞 {s.phone}</div>}
                <div className="student-stats">
                  <div className="student-stat">
                    <div className="student-stat-value">{s.totalEnrolled ?? 0}</div>
                    <div className="student-stat-label">Enrolled</div>
                  </div>
                  <div className="student-stat">
                    <div className="student-stat-value">{s.completedCourses ?? 0}</div>
                    <div className="student-stat-label">Completed</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/students/${s._id}`)}>View</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEnrollTarget(s); setShowEnroll(true); }}>🎓</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditStudent(s); setShowModal(true); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn${page === p ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button className="page-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <StudentModal student={editStudent} onClose={() => { setShowModal(false); setEditStudent(null); }} onSave={handleSave} />
      )}
      {showEnroll && (
        <EnrollModal
          preSelectedStudent={enrollTarget}
          onClose={(r) => { setShowEnroll(false); setEnrollTarget(null); if (r) load(); }}
        />
      )}
    </div>
  );
};

export default StudentsPage;
