import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.detail || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;

// ── Curriculum ─────────────────────────────────────────────────────────────
export const curriculumService = {
  getExams: () => api.get('/exams'),
  getExam: (id) => api.get(`/exams/${id}`),
  getSubjects: (examId) => api.get(`/exams/${examId}/subjects`),
  getTopics: (subjectId) => api.get(`/subjects/${subjectId}/topics`),
  getTopic: (topicId) => api.get(`/topics/${topicId}`),
  getResourcesByTopic: (topicId) => api.get(`/topics/${topicId}/resources`),
  getResource: (resourceId) => api.get(`/resources/${resourceId}`),
};

// ── Students ───────────────────────────────────────────────────────────────
export const studentService = {
  createStudent: (data) => api.post('/students', data),
  getStudent: (id) => api.get(`/students/${id}`),
  getProfile: (id) => api.get(`/students/${id}/profile`),
  addAssessment: (id, data) => api.post(`/students/${id}/assessment`, data),
  addTopics: (id, data) => api.post(`/students/${id}/topics`, data),
};

// ── Assessment ─────────────────────────────────────────────────────────────
export const assessmentService = {
  startAssessment: (studentId) => api.post(`/students/${studentId}/assessment/start`),
  submitAssessment: (studentId, data) => api.post(`/students/${studentId}/assessment/submit`, data),
};

// ── Recommendations ────────────────────────────────────────────────────────
export const recommendationService = {
  getRecommendations: (studentId) => api.get(`/students/${studentId}/recommendations`),
};

// ── Planner & Progress ─────────────────────────────────────────────────────
export const plannerService = {
  getStudyPlan: (studentId) => api.get(`/students/${studentId}/study-plan`),
  logProgress: (studentId, data) => api.post(`/students/${studentId}/progress`, data),
  getProgress: (studentId) => api.get(`/students/${studentId}/progress`),
  getAnalytics: (studentId) => api.get(`/students/${studentId}/analytics`),
};
