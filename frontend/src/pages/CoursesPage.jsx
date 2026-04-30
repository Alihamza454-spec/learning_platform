import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { courseAPI } from '../services/api';
import CourseCard from '../components/CourseCard';
import CourseModal from '../components/CourseModal';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Web Development', 'Data Science', 'Mobile Development', 'DevOps', 'Design', 'Business', 'Marketing', 'Other'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const CoursesPage = () => {
  const { courses, loading, pagination, fetchCourses } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editCourse, setEditCourse] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: '', level: '', page: 1 });

  const load = useCallback(() => {
    const params = { page: filters.page, limit: 9 };
    if (filters.category && filters.category !== 'All') params.category = filters.category;
    if (filters.level && filters.level !== 'All') params.level = filters.level;
    if (filters.search) params.search = filters.search;
    fetchCourses(params);
  }, [filters, fetchCourses]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data) => {
    try {
      if (editCourse) {
        await courseAPI.update(editCourse._id, data);
        toast.success('Course updated!');
      } else {
        await courseAPI.create(data);
        toast.success('Course created!');
      }
      setShowModal(false);
      setEditCourse(null);
      load();
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? This cannot be undone.`)) return;
    try {
      await courseAPI.delete(course._id);
      toast.success('Course deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEdit = (course) => { setEditCourse(course); setShowModal(true); };

  const totalPages = pagination.courses?.pages || 1;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📚 <span>Courses</span></h1>
          <p className="page-subtitle">{pagination.courses?.total ?? 0} courses available</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditCourse(null); setShowModal(true); }}>
          ➕ New Course
        </button>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search courses..."
            value={filters.search}
            onChange={e => setFilters(p => ({ ...p, search: e.target.value, page: 1 }))}
          />
        </div>
        <select className="filter-select" value={filters.category} onChange={e => setFilters(p => ({ ...p, category: e.target.value, page: 1 }))}>
          {CATEGORIES.map(c => <option key={c} value={c === 'All' ? '' : c}>{c}</option>)}
        </select>
        <select className="filter-select" value={filters.level} onChange={e => setFilters(p => ({ ...p, level: e.target.value, page: 1 }))}>
          {LEVELS.map(l => <option key={l} value={l === 'All' ? '' : l}>{l}</option>)}
        </select>
      </div>

      {loading.courses ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <div className="empty-title">No courses found</div>
          <p className="empty-desc">Try adjusting your filters or create a new course</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>➕ Create Course</button>
        </div>
      ) : (
        <>
          <div className="courses-grid">
            {courses.map(c => (
              <CourseCard key={c._id} course={c} onEdit={handleEdit} onDelete={handleDelete} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={filters.page <= 1} onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}>← Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn${filters.page === p ? ' active' : ''}`} onClick={() => setFilters(prev => ({ ...prev, page: p }))}>{p}</button>
              ))}
              <button className="page-btn" disabled={filters.page >= totalPages} onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}>Next →</button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <CourseModal
          course={editCourse}
          onClose={() => { setShowModal(false); setEditCourse(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default CoursesPage;
