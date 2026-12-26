import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('internai_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('internai_token');
      localStorage.removeItem('internai_user');
    }
    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.response?.data?.details && typeof error.response.data.details === 'object') {
    return Object.values(error.response.data.details).join(' ');
  }
  return error?.message || fallback;
};

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const studentApi = {
  getProfile: () => api.get('/student/profile'),
  updateProfile: (data) => api.put('/student/profile', data),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/student/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  downloadResume: () => api.get('/student/resume', { responseType: 'blob' }),
  getDashboard: () => api.get('/student/dashboard'),
};

export const internshipApi = {
  search: (params) => api.get('/internships', { params }),
  getById: (id) => api.get(`/internships/${id}`),
  getCategories: () => api.get('/internships/categories'),
  getPublicStats: () => api.get('/public/stats'),
};

export const recommendationApi = {
  generate: (topN) => api.post('/recommendations/generate', null, { params: topN ? { topN } : {} }),
  getSaved: () => api.get('/recommendations'),
  getSkillGap: (internshipId) =>
    api.get('/recommendations/skill-gap', { params: internshipId ? { internshipId } : {} }),
};

export const applicationApi = {
  apply: (data) => api.post('/applications', data),
  getMine: () => api.get('/applications/my'),
  saveInternship: (id) => api.post(`/saved-internships/${id}`),
  unsaveInternship: (id) => api.delete(`/saved-internships/${id}`),
  getSaved: () => api.get('/saved-internships'),
};

export const notificationApi = {
  list: () => api.get('/notifications'),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export const adminApi = {
  getAnalytics: () => api.get('/admin/analytics'),
  getStudents: () => api.get('/admin/students'),
  toggleStudentActive: (userId) => api.patch(`/admin/students/${userId}/toggle-active`),
  getInternships: (params) => api.get('/admin/internships', { params }),
  createInternship: (data) => api.post('/admin/internships', data),
  updateInternship: (id, data) => api.put(`/admin/internships/${id}`, data),
  deleteInternship: (id) => api.delete(`/admin/internships/${id}`),
  getApplications: () => api.get('/admin/applications'),
  updateApplicationStatus: (id, data) => api.patch(`/admin/applications/${id}/status`, data),
  broadcastNotification: (data) => api.post('/admin/notifications/broadcast', data),
};

export default api;
