import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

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
    const token = typeof window !== 'undefined' 
      ? (sessionStorage.getItem('examprep-token') || localStorage.getItem('examprep-token'))
      : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const extractErrorMessage = (error) => {
  if (!error) return 'An unexpected error occurred';

  const detail = error.response?.data?.detail ?? error.response?.data?.message;

  // 1. Plain string message
  if (typeof detail === 'string' && detail.trim()) {
    return detail;
  }

  // 2. FastAPI validation error list (e.g. 422 Unprocessable Entity)
  if (Array.isArray(detail) && detail.length > 0) {
    const errorStrings = detail.map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object') {
        const field = Array.isArray(item.loc) && item.loc.length > 0 ? item.loc[item.loc.length - 1] : '';
        const msg = item.msg || item.message || '';
        if (field && msg) {
          return `${field}: ${msg}`;
        }
        return msg || JSON.stringify(item);
      }
      return String(item);
    }).filter(Boolean);

    if (errorStrings.length > 0) {
      return errorStrings.join('; ');
    }
  }

  // 3. Object detail (e.g. { message: "..." } or { msg: "..." })
  if (detail && typeof detail === 'object') {
    if (detail.message && typeof detail.message === 'string') return detail.message;
    if (detail.msg && typeof detail.msg === 'string') return detail.msg;
    try {
      return JSON.stringify(detail);
    } catch {
      // fallback
    }
  }

  // 4. Axios standard error message
  if (error.message && typeof error.message === 'string' && error.message !== '[object Object]') {
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
};

// Response interceptor for automatic error extraction & 401 handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('examprep-token');
        sessionStorage.removeItem('examprep-student');
        localStorage.removeItem('examprep-token');
        localStorage.removeItem('examprep-student');
      }
      // Only redirect to /login if the user is currently on an authenticated/protected route
      const protectedPrefixes = [
        '/admin', '/dashboard', '/roadmap', '/practice', '/planner',
        '/study-plan', '/progress', '/analytics', '/resources',
        '/profile', '/settings', '/assessment', '/recommendations'
      ];
      if (
        typeof window !== 'undefined' &&
        protectedPrefixes.some(prefix => window.location.pathname.startsWith(prefix))
      ) {
        window.location.href = '/login';
      }
    }
    const message = extractErrorMessage(error);
    return Promise.reject(new Error(message));
  }
);

export default api;

// ── Authentication ────────────────────────────────────────────────────────
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  googleLogin: (payload) => api.post('/auth/google', payload),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// ── Students & Profile ───────────────────────────────────────────────────
export const studentService = {
  getMe: () => api.get('/students/me'),
  updateMe: (data) => api.put('/students/me', data),
  uploadAvatar: (formData) => api.post('/students/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteAvatar: () => api.delete('/students/me/avatar'),
  getStudent: (id) => api.get(`/students/${id}`),
  getProfile: (id) => api.get(`/students/${id}/profile`),
  addAssessment: (id, data) => api.post(`/students/${id}/assessment`, data),
  addTopics: (id, data) => api.post(`/students/${id}/topics`, data),
};

export const getBackendBaseUrl = () => {
  const apiBase = API_BASE_URL;
  return apiBase.replace(/\/api\/?$/, '');
};

export const getMediaUrl = (relativeUrl) => {
  if (!relativeUrl) return '';
  if (relativeUrl.startsWith('http')) return relativeUrl;
  const base = getBackendBaseUrl();
  return `${base}${relativeUrl.startsWith('/') ? '' : '/'}${relativeUrl}`;
};

// ── Curriculum ───────────────────────────────────────────────────────────
export const curriculumService = {
  getExams: () => api.get('/exams'),
  getExam: (id) => api.get(`/exams/${id}`),
  getSubjects: (examId) => api.get(`/exams/${examId}/subjects`),
  getSubject: (subjectId) => api.get(`/subjects/${subjectId}`),
  getTopics: (subjectIdOrExamId, maybeSubjectId) => {
    const subjectId = maybeSubjectId || subjectIdOrExamId;
    return api.get(`/subjects/${subjectId}/topics`);
  },
  getTopic: (topicId) => api.get(`/topics/${topicId}`),
  getResourcesByTopic: (topicId) => api.get(`/topics/${topicId}/resources`),
  getResource: (resourceId) => api.get(`/resources/${resourceId}`),
  getAllResources: (params = 100) => {
    const queryParams = typeof params === 'number' ? { limit: params } : params;
    return api.get('/resources', { params: queryParams });
  },
  getQuestionPapers: (exam = 'GATE CSE') => api.get('/resources', { params: { type: 'PYQ', exam } }),
  getQuestionPaperDownloadUrl: (resourceId) => `${getBackendBaseUrl()}/api/resources/${resourceId}/download`,
  getQuestionPaperViewUrl: (relativeUrl) => getMediaUrl(relativeUrl),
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
  generateDiagnostic: (data) =>
    api.post('/assessments/generate-diagnostic', data),
  submitDiagnosticAnswer: (sessionId, data) =>
    api.post(`/assessments/${sessionId}/answer`, data),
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
  getStudyPlan: (studentId) => studentId
    ? api.get(`/students/${studentId}/study-plan`)
    : api.get('/planner'),
  generateStudyPlan: () => api.post('/planner/generate'),
  createSession: (data) => api.post('/planner/sessions', data),
  completeSession: (sessionId) => api.post(`/planner/sessions/${sessionId}/complete`),
  logProgress: (studentId, data) => api.post(`/students/${studentId}/progress`, data),
};

// ── Practice Solver ──────────────────────────────────────────────────────
export const practiceService = {
  getQuestions: (params) => api.get('/practice/questions', { params }),
  generateQuestion: (data) => api.post('/practice/generate', data),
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

// ── Admin Services ────────────────────────────────────────────────────────
export const adminService = {
  getDashboard: (range = '6M') => {
    const valid = ['7D', '30D', '3M', '6M', '1Y'];
    const safeRange = typeof range === 'string' && valid.includes(range) ? range : '6M';
    return api.get('/admin/dashboard', { params: { range: safeRange } });
  },
  getStudents: (params) => api.get('/admin/students', { params: typeof params === 'object' && params !== null ? params : {} }),
  getStudent: (id) => api.get(`/admin/students/${id}`),
  getAnalytics: (range = '30D') => {
    const valid = ['7D', '30D', '3M', '6M', '1Y'];
    const safeRange = typeof range === 'string' && valid.includes(range) ? range : '30D';
    return api.get('/admin/analytics', { params: { range: safeRange } });
  },
  getContent: () => api.get('/admin/content'),
  getResources: (params) => api.get('/admin/resources', { params: typeof params === 'object' && params !== null ? params : {} }),
  toggleResourceStatus: (id) => api.patch(`/admin/resources/${id}/toggle-status`),
  getActivity: (params) => api.get('/admin/activity', { params: typeof params === 'object' && params !== null ? params : {} }),
  getHealth: () => api.get('/admin/health'),
};
