import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, studentService } from '../services/api';
import { mockResources } from '../data/mockResources';

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  // JWT Token State
  const [token, setTokenState] = useState(() => localStorage.getItem('examprep-token') || '');

  // Student Profile
  const [student, setStudentState] = useState(() => {
    try {
      const saved = localStorage.getItem('examprep-student');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Active Exam
  const [selectedExam, setSelectedExamState] = useState(() => {
    try {
      const saved = localStorage.getItem('examprep-exam');
      return saved ? JSON.parse(saved) : {
        id: '31ec1a14-468d-5d9a-8506-681b1fea72fa',
        title: 'GATE CSE 2026',
        subtitle: 'Computer Science & Engineering',
        subjectsCount: 11,
        topicsCount: 78,
        category: 'Graduation / Competitive Exam',
        difficulty: 'Hard'
      };
    } catch (e) {
      return null;
    }
  });

  // Resources State
  const [resources, setResourcesState] = useState(mockResources);

  // Preparation Category State
  const [prepCategory, setPrepCategory] = useState('INTERMEDIATE');

  // Completed Topic IDs
  const [completedTopicIds, setCompletedTopicIds] = useState([]);

  // Toast Notification System
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(false);

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const toggleResourceBookmark = (resourceId) => {
    setResourcesState(prev => prev.map(res => 
      res.id === resourceId ? { ...res, bookmarked: !res.bookmarked } : res
    ));
    addToast('Bookmark updated!', 'info');
  };

  // Helper to sync token & user state
  const setToken = (newToken) => {
    if (newToken) {
      localStorage.setItem('examprep-token', newToken);
      setTokenState(newToken);
    } else {
      localStorage.removeItem('examprep-token');
      setTokenState('');
      setStudentState(null);
      localStorage.removeItem('examprep-student');
    }
  };

  // Fetch current authenticated user on app load if token exists
  useEffect(() => {
    if (token) {
      authService.getMe()
        .then(user => {
          setStudentState(user);
          localStorage.setItem('examprep-student', JSON.stringify(user));
        })
        .catch(err => {
          console.warn("Session expired or invalid token:", err.message);
          setToken('');
        });
    }
  }, [token]);

  // Auth Methods
  const loginUser = async (email, password) => {
    setLoading(true);
    try {
      const res = await authService.login(email, password);
      setToken(res.access_token);
      setStudentState(res.user);
      localStorage.setItem('examprep-student', JSON.stringify(res.user));
      addToast(`Welcome back, ${res.user.full_name.split(' ')[0]}!`, 'success');
      return res;
    } catch (err) {
      addToast(err.message || 'Login failed. Check your credentials.', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (formData) => {
    setLoading(true);
    try {
      const res = await authService.register(formData);
      setToken(res.access_token);
      setStudentState(res.user);
      localStorage.setItem('examprep-student', JSON.stringify(res.user));
      addToast('Registration successful! Welcome to Exam Preparation Platform.', 'success');
      return res;
    } catch (err) {
      addToast(err.message || 'Registration failed.', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // Ignore logout API errors
    } finally {
      setToken('');
      addToast('Successfully logged out.', 'info');
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const updated = await studentService.updateMe(profileData);
      setStudentState(updated);
      localStorage.setItem('examprep-student', JSON.stringify(updated));
      addToast('Profile updated successfully!', 'success');
      return updated;
    } catch (err) {
      addToast(err.message || 'Failed to update profile', 'error');
      throw err;
    }
  };

  return (
    <StudentContext.Provider value={{
      token,
      student,
      setStudent: setStudentState,
      isAuthenticated: !!token,
      selectedExam,
      setSelectedExam: setSelectedExamState,
      resources,
      toggleResourceBookmark,
      prepCategory,
      setPrepCategory,
      completedTopicIds,
      setCompletedTopicIds,
      loginUser,
      registerUser,
      logoutUser,
      updateProfile,
      loading,
      toasts,
      addToast,
      removeToast
    }}>
      {children}
    </StudentContext.Provider>
  );
}

export function useStudent() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudent must be used within a StudentProvider');
  }
  return context;
}
