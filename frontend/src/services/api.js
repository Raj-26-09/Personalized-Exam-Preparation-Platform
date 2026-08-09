import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30s timeout
});

// Request interceptor to inject Authorization Bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('examprep-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for automatic error extraction & 401 handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('examprep-token');
      // If not on login/register, redirect cleanly
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    const message = error.response?.data?.detail || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export default api;

// ── Authentication ────────────────────────────────────────────────────────
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// ── Students & Profile ───────────────────────────────────────────────────
export const studentService = {
  getMe: () => api.get('/students/me'),
  updateMe: (data) => api.put('/students/me', data),
  getStudent: (id) => api.get(`/students/${id}`),
  getProfile: (id) => api.get(`/students/${id}/profile`),
  addAssessment: (id, data) => api.post(`/students/${id}/assessment`, data),
  addTopics: (id, data) => api.post(`/students/${id}/topics`, data),
};

// ── Curriculum ───────────────────────────────────────────────────────────
export const curriculumService = {
  getExams: () => api.get('/exams'),
  getExam: (id) => api.get(`/exams/${id}`),
  getSubjects: (examId) => api.get(`/exams/${examId}/subjects`),
  getSubject: (subjectId) => api.get(`/subjects/${subjectId}`),
  getTopics: (subjectId) => api.get(`/subjects/${subjectId}/topics`),
  getTopic: (topicId) => api.get(`/topics/${topicId}`),
  getResourcesByTopic: (topicId) => api.get(`/topics/${topicId}/resources`),
  getResource: (resourceId) => api.get(`/resources/${resourceId}`),
  getAllResources: (limit = 100) => api.get('/resources', { params: { limit } }),
};

// ── Assessment (Turn-Based Diagnostic) ──────────────────────────────────
export const assessmentService = {
  startAssessment: (studentId, topicId) =>
    api.post('/assessments/start', { student_id: studentId, topic_id: topicId }),
  submitAnswer: (sessionId, studentAnswer) =>
    api.post(`/assessments/${sessionId}/responses`, { student_answer: studentAnswer }),
  finalizeAssessment: (sessionId) =>
    api.post(`/assessments/${sessionId}/submit`),
  getAssessmentResults: (sessionId) =>
    api.get(`/assessments/${sessionId}/result`),
};

// ── Recommendations ──────────────────────────────────────────────────────
export const recommendationService = {
  getRecommendations: (studentId) => studentId ? api.get(`/students/${studentId}/recommendations`) : api.get('/recommendations'),
  getNextRecommendedTopic: () => api.get('/recommendations/next'),
};

// ── Roadmap ──────────────────────────────────────────────────────────────
export const roadmapService = {
  getRoadmap: () => api.get('/roadmap'),
  generateRoadmap: () => api.post('/roadmap/generate'),
  completeRoadmapItem: (itemId, completed = true) =>
    api.post(`/roadmap/items/${itemId}/complete`, { completed }),
};

// ── Study Planner ────────────────────────────────────────────────────────
export const plannerService = {
  getStudyPlan: () => api.get('/planner'),
  generateStudyPlan: () => api.post('/planner/generate'),
  createSession: (data) => api.post('/planner/sessions', data),
  completeSession: (sessionId) => api.post(`/planner/sessions/${sessionId}/complete`),
};

// ── Practice Solver ──────────────────────────────────────────────────────
export const practiceService = {
  getQuestions: (params) => api.get('/practice/questions', { params }),
  submitAttempt: (data) => api.post('/practice/attempt', data),
  getHistory: () => api.get('/practice/history'),
  getStatistics: () => api.get('/practice/statistics'),
};

// ── Progress Tracking ───────────────────────────────────────────────────
export const progressService = {
  getOverallProgress: () => api.get('/progress'),
  getSubjectProgress: () => api.get('/progress/subjects'),
  getTopicProgressList: () => api.get('/progress/topics'),
  updateTopicProgress: (topicId, data) => api.post(`/progress/topics/${topicId}`, data),
};

// ── Analytics ────────────────────────────────────────────────────────────
export const analyticsService = {
  getOverview: () => api.get('/analytics/overview'),
  getStudyActivity: () => api.get('/analytics/study-activity'),
  getSubjectPerformance: () => api.get('/analytics/subject-performance'),
  getDifficultyDistribution: () => api.get('/analytics/difficulty-distribution'),
  getCompletionTrend: () => api.get('/analytics/completion-trend'),
};

// ── Consolidated Dashboard ───────────────────────────────────────────────
export const dashboardService = {
  getDashboard: () => api.get('/dashboard'),
};
