import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // Increased to 30s for LLM calls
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

// ── LLM Assessment (Chat-Based) ────────────────────────────────────────────
export const assessmentService = {
  // Start a new LLM chat assessment session for a specific topic
  startAssessment: (studentId, topicId) =>
    api.post('/assessment/start', { student_id: studentId, topic_id: topicId }),

  // Submit a student's text answer for the current session turn
  submitAnswer: (sessionId, studentAnswer) =>
    api.post('/assessment/submit-answer', { session_id: sessionId, student_answer: studentAnswer }),

  // Get the completed session results and mapped resources
  getAssessmentResults: (sessionId) =>
    api.get(`/assessment/session/${sessionId}/results`),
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
