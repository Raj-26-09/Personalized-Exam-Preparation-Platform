import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, studentService } from '../services/api';

const StudentContext = createContext(null);

export function cleanExamTitle(raw) {
  if (!raw || typeof raw !== 'string') return 'GATE CSE 2026';
  if (raw.includes('dtype:') || raw.includes('Name:') || raw.includes('exam GATE')) {
    const match = raw.match(/GATE\s+[A-Z0-9]+|JEE\s+[A-Za-z0-9]+|NEET\s+[A-Za-z0-9]+|UPSC\s+[A-Za-z0-9]+/i);
    if (match) return match[0].toUpperCase() + ' 2026';
    const cleaned = raw.replace(/exam\s+/gi, ' ').split('\n')[0].replace(/Name:.*|dtype:.*/g, '').trim();
    return cleaned || 'GATE CSE 2026';
  }
  return raw;
}

function normalizeExam(exam) {
  if (!exam || typeof exam !== 'object') return null;
  const examId = exam.id || exam.exam_id || '';
  if (!examId) return null;
  const rawTitle = exam.name || exam.title || 'Curriculum Path';
  const cleanTitle = cleanExamTitle(rawTitle);
  return {
    ...exam,
    id: examId,
    exam_id: examId,
    name: cleanTitle,
    title: cleanTitle,
  };
}

export function StudentProvider({ children }) {
  // Purge any legacy persistent tokens from localStorage on startup
  // This guarantees that once the project/window is closed, a new user must sign in
  useEffect(() => {
    try {
      localStorage.removeItem('examprep-token');
      localStorage.removeItem('examprep-student');
    } catch (e) {}
  }, []);

  // JWT Token State (Session Scoped)
  const [token, setTokenState] = useState(() => {
    try {
      return sessionStorage.getItem('examprep-token') || '';
    } catch (e) {
      return '';
    }
  });

  // Student Profile (Session Scoped)
  const [student, setStudentState] = useState(() => {
    try {
      const saved = sessionStorage.getItem('examprep-student');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Active Exam
  const [selectedExam, setSelectedExamState] = useState(() => {
    try {
      const saved = localStorage.getItem('examprep-exam');
      if (!saved) {
        return normalizeExam({
          id: '31ec1a14-468d-5d9a-8506-681b1fea72fa',
          exam_id: '31ec1a14-468d-5d9a-8506-681b1fea72fa',
          name: 'GATE CSE 2026',
          title: 'GATE CSE 2026',
          subtitle: 'Computer Science & Engineering',
          subjectsCount: 11,
          topicsCount: 78,
          category: 'Graduation / Competitive Exam',
          difficulty: 'Hard'
        });
      }
      const parsed = JSON.parse(saved);
      return normalizeExam(parsed) || normalizeExam({
        id: '31ec1a14-468d-5d9a-8506-681b1fea72fa',
        exam_id: '31ec1a14-468d-5d9a-8506-681b1fea72fa',
        name: 'GATE CSE 2026',
        title: 'GATE CSE 2026',
      });
    } catch (e) {
      return normalizeExam({
        id: '31ec1a14-468d-5d9a-8506-681b1fea72fa',
        exam_id: '31ec1a14-468d-5d9a-8506-681b1fea72fa',
        name: 'GATE CSE 2026',
        title: 'GATE CSE 2026',
      });
    }
  });

  const [onboardingData, setOnboardingDataState] = useState(() => {
    try {
      const saved = sessionStorage.getItem('examprep-onboarding');
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  });

  const [assessmentResponses, setAssessmentResponses] = useState({});

  // Resources State
  const [resources, setResourcesState] = useState([]);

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
      sessionStorage.setItem('examprep-token', newToken);
      setTokenState(newToken);
    } else {
      sessionStorage.removeItem('examprep-token');
      sessionStorage.removeItem('examprep-student');
      setTokenState('');
      setStudentState(null);
    }
    try {
      localStorage.removeItem('examprep-token');
      localStorage.removeItem('examprep-student');
    } catch (e) {}
  };

  const setSelectedExam = (exam) => {
    const normalized = normalizeExam(exam);
    setSelectedExamState(normalized);
    if (normalized) {
      try {
        localStorage.setItem('examprep-exam', JSON.stringify(normalized));
      } catch (e) {}
    } else {
      localStorage.removeItem('examprep-exam');
    }
  };

  const setOnboardingData = (data) => {
    const safeData = data && typeof data === 'object' ? data : {};
    setOnboardingDataState(safeData);
    try {
      sessionStorage.setItem('examprep-onboarding', JSON.stringify(safeData));
    } catch (e) {}
  };

  // Fetch current authenticated user on app load if token exists
  useEffect(() => {
    if (token) {
      authService.getMe()
        .then(user => {
          setStudentState(user);
          sessionStorage.setItem('examprep-student', JSON.stringify(user));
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
      sessionStorage.setItem('examprep-student', JSON.stringify(res.user));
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
      sessionStorage.setItem('examprep-student', JSON.stringify(res.user));
      addToast('Registration successful! Welcome to PrepAI.', 'success');
      return res;
    } catch (err) {
      addToast(err.message || 'Registration failed.', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async (credentialOrPayload) => {
    setLoading(true);
    try {
      const payload = typeof credentialOrPayload === 'string'
        ? { credential: credentialOrPayload }
        : credentialOrPayload;
      const res = await authService.googleLogin(payload);
      setToken(res.access_token);
      setStudentState(res.user);
      sessionStorage.setItem('examprep-student', JSON.stringify(res.user));
      addToast(`Welcome, ${res.user.full_name.split(' ')[0]}!`, 'success');
      return res;
    } catch (err) {
      addToast(err.message || 'Google sign-in failed.', 'error');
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
      sessionStorage.setItem('examprep-student', JSON.stringify(updated));
      addToast('Profile updated successfully!', 'success');
      return updated;
    } catch (err) {
      addToast(err.message || 'Failed to update profile', 'error');
      throw err;
    }
  };

  const uploadAvatar = async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const updated = await studentService.uploadAvatar(formData);
      setStudentState(updated);
      sessionStorage.setItem('examprep-student', JSON.stringify(updated));
      addToast('Profile picture updated successfully!', 'success');
      return updated;
    } catch (err) {
      addToast(err.message || 'Failed to upload profile picture.', 'error');
      throw err;
    }
  };

  const deleteAvatar = async () => {
    try {
      const updated = await studentService.deleteAvatar();
      setStudentState(updated);
      sessionStorage.setItem('examprep-student', JSON.stringify(updated));
      addToast('Profile picture removed.', 'info');
      return updated;
    } catch (err) {
      addToast(err.message || 'Failed to remove profile picture.', 'error');
      throw err;
    }
  };

  const resetAllProgress = async () => {
    try {
      sessionStorage.removeItem('examprep-onboarding');
      localStorage.removeItem('examprep-onboarding');

      setOnboardingDataState({});
      setAssessmentResponses({});
      setCompletedTopicIds([]);
      addToast('Local state and cache reset successfully.', 'info');
    } catch (e) {
      console.error('Error resetting progress cache:', e);
    }
  };

  const role = student?.role || 'student';
  const isAdmin = (student?.role || '').toLowerCase() === 'admin';

  const contextValue = React.useMemo(() => ({
    token,
    student,
    setStudent: setStudentState,
    isAuthenticated: !!token,
    role,
    isAdmin,
    selectedExam,
    setSelectedExam,
    onboardingData,
    setOnboardingData,
    assessmentResponses,
    setAssessmentResponses,
    resources,
    toggleResourceBookmark,
    prepCategory,
    setPrepCategory,
    completedTopicIds,
    setCompletedTopicIds,
    loginUser,
    registerUser,
    loginWithGoogle,
    logoutUser,
    updateProfile,
    uploadAvatar,
    deleteAvatar,
    resetAllProgress,
    loading,
    toasts,
    addToast,
    removeToast
  }), [
    token,
    student,
    role,
    isAdmin,
    selectedExam,
    onboardingData,
    assessmentResponses,
    resources,
    prepCategory,
    completedTopicIds,
    loading,
    toasts
  ]);

  return (
    <StudentContext.Provider value={contextValue}>
      {children}
    </StudentContext.Provider>
  );
}

const defaultStudentContext = {
  token: '',
  student: null,
  isAuthenticated: false,
  role: 'student',
  isAdmin: false,
  selectedExam: null,
  setSelectedExam: () => {},
  onboardingData: {},
  setOnboardingData: () => {},
  assessmentResponses: {},
  setAssessmentResponses: () => {},
  resources: [],
  toggleResourceBookmark: () => {},
  prepCategory: 'INTERMEDIATE',
  setPrepCategory: () => {},
  completedTopicIds: [],
  setCompletedTopicIds: () => {},
  loginUser: async () => {},
  registerUser: async () => {},
  logoutUser: async () => {},
  updateProfile: async () => {},
  uploadAvatar: async () => {},
  deleteAvatar: async () => {},
  loading: false,
  toasts: [],
  addToast: () => {},
  removeToast: () => {}
};

export function useStudent() {
  const context = useContext(StudentContext);
  return context || defaultStudentContext;
}
