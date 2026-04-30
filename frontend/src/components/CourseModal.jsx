import React, { useState, useEffect } from 'react';

const CATEGORIES = ['Web Development', 'Data Science', 'Mobile Development', 'DevOps', 'Design', 'Business', 'Marketing', 'Other'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const DEFAULT_FORM = {
  title: '', description: '', instructor: '',
  category: 'Web Development', level: 'Beginner',
  duration: '', price: '', totalLessons: '', tags: '',
};

const CourseModal = ({ course, onClose, onSave }) => {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const isEdit = !!course;

  useEffect(() => {
    if (course) {
      setForm({
        title: course.title || '',
        description: course.description || '',
        instructor: course.instructor || '',
        category: course.category || 'Web Development',
        level: course.level || 'Beginner',
        duration: course.duration || '',
        price: course.price ?? '',
        totalLessons: course.totalLessons || '',
        tags: course.tags?.join(', ') || '',
      });
    }
  }, [course]);

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        duration: Number(form.duration),
        price: Number(form.price),
        totalLessons: Number(form.totalLessons) || 0,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      await onSave(payload);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? '✏️ Edit Course' : '➕ New Course'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label">Course Title *</label>
            <input className="form-input" name="title" value={form.title} onChange={handleChange} placeholder="e.g. React Masterclass 2024" required />
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-textarea" name="description" value={form.description} onChange={handleChange} placeholder="Describe what students will learn..." required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Instructor *</label>
              <input className="form-input" name="instructor" value={form.instructor} onChange={handleChange} placeholder="Instructor name" required />
            </div>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Level</label>
              <select className="form-select" name="level" value={form.level} onChange={handleChange}>
                {LEVELS.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Duration (hours) *</label>
              <input className="form-input" name="duration" type="number" min="0.5" step="0.5" value={form.duration} onChange={handleChange} placeholder="e.g. 12" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Price ($) *</label>
              <input className="form-input" name="price" type="number" min="0" value={form.price} onChange={handleChange} placeholder="0 for free" required />
            </div>
            <div className="form-group">
              <label className="form-label">Total Lessons</label>
              <input className="form-input" name="totalLessons" type="number" min="0" value={form.totalLessons} onChange={handleChange} placeholder="e.g. 48" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma separated)</label>
            <input className="form-input" name="tags" value={form.tags} onChange={handleChange} placeholder="react, javascript, frontend" />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Saving...' : isEdit ? '💾 Update Course' : '🚀 Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseModal;
