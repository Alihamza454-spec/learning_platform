import React from 'react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_ICONS = {
  'Web Development': '🌐',
  'Data Science': '📊',
  'Mobile Development': '📱',
  'DevOps': '⚙️',
  'Design': '🎨',
  'Business': '💼',
  'Marketing': '📢',
  'Other': '📦',
};

const CATEGORY_CLASSES = {
  'Web Development': 'cat-web',
  'Data Science': 'cat-data',
  'Mobile Development': 'cat-mobile',
  'DevOps': 'cat-devops',
  'Design': 'cat-design',
  'Other': 'cat-other',
};

const CourseCard = ({ course, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const icon = CATEGORY_ICONS[course.category] || '📦';
  const catClass = CATEGORY_CLASSES[course.category] || 'cat-other';

  const handleClick = (e) => {
    if (e.target.closest('.card-action')) return;
    navigate(`/courses/${course._id}`);
  };

  return (
    <div className="course-card" onClick={handleClick}>
      <div className={`course-thumbnail ${catClass}`}>{icon}</div>
      <div className="course-body">
        <span className="course-category">{course.category}</span>
        <h3 className="course-title">{course.title}</h3>
        <p className="course-instructor">by {course.instructor}</p>
        <div className="course-meta">
          <span className="meta-tag">⏱ {course.duration}h</span>
          <span className={`badge badge-${course.level?.toLowerCase()}`}>{course.level}</span>
          {course.rating > 0 && <span className="meta-tag">⭐ {course.rating}</span>}
        </div>
        <div className="course-footer">
          <span className={`course-price ${course.price === 0 ? 'free' : ''}`}>
            {course.price === 0 ? 'Free' : `$${course.price}`}
          </span>
          <span className="enrollment-count">
            👤 {course.enrollmentCount ?? course.enrolledStudents?.length ?? 0} enrolled
          </span>
        </div>
        {(onEdit || onDelete) && (
          <div style={{ display: 'flex', gap: 8, marginTop: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            {onEdit && (
              <button className="btn btn-ghost btn-sm card-action" onClick={e => { e.stopPropagation(); onEdit(course); }}>
                ✏️ Edit
              </button>
            )}
            {onDelete && (
              <button className="btn btn-danger btn-sm card-action" onClick={e => { e.stopPropagation(); onDelete(course); }}>
                🗑 Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseCard;
