import React, { createContext, useContext, useState, useCallback } from 'react';
import { courseAPI, studentAPI } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ courses: null, students: null });
  const [loading, setLoading] = useState({ courses: false, students: false, stats: false });
  const [pagination, setPagination] = useState({ courses: {}, students: {} });

  const fetchCourses = useCallback(async (params = {}) => {
    setLoading(prev => ({ ...prev, courses: true }));
    try {
      const res = await courseAPI.getAll(params);
      setCourses(res.data);
      setPagination(prev => ({ ...prev, courses: res.pagination }));
      return res;
    } catch (err) {
      throw err;
    } finally {
      setLoading(prev => ({ ...prev, courses: false }));
    }
  }, []);

  const fetchStudents = useCallback(async (params = {}) => {
    setLoading(prev => ({ ...prev, students: true }));
    try {
      const res = await studentAPI.getAll(params);
      setStudents(res.data);
      setPagination(prev => ({ ...prev, students: res.pagination }));
      return res;
    } catch (err) {
      throw err;
    } finally {
      setLoading(prev => ({ ...prev, students: false }));
    }
  }, []);

  const fetchStats = useCallback(async () => {
    setLoading(prev => ({ ...prev, stats: true }));
    try {
      const [courseStats, studentStats] = await Promise.all([
        courseAPI.getStats(),
        studentAPI.getStats(),
      ]);
      setStats({ courses: courseStats.data, students: studentStats.data });
    } catch (err) {
      console.error('Stats fetch error:', err);
    } finally {
      setLoading(prev => ({ ...prev, stats: false }));
    }
  }, []);

  return (
    <AppContext.Provider value={{
      courses, setCourses,
      students, setStudents,
      stats, loading, pagination,
      fetchCourses, fetchStudents, fetchStats,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
