import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// Course API
export const courseAPI = {
  getAll: (params = {}) => api.get('/courses', { params }),
  getById: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
  getStudents: (id) => api.get(`/courses/${id}/students`),
  getStats: () => api.get('/courses/stats/overview'),
};

// Student API
export const studentAPI = {
  getAll: (params = {}) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  enroll: (studentId, courseId) => api.post(`/students/${studentId}/enroll/${courseId}`),
  unenroll: (studentId, courseId) => api.delete(`/students/${studentId}/unenroll/${courseId}`),
  updateProgress: (studentId, courseId, progress) =>
    api.patch(`/students/${studentId}/progress/${courseId}`, { progress }),
  getCourses: (studentId) => api.get(`/students/${studentId}/courses`),
  getStats: () => api.get('/students/stats/overview'),
};

export default api;
