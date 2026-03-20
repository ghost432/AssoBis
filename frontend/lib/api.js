import axios from 'axios';
import Cookies from 'js-cookie';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
});

// Intercepteur requête : ajoute le token JWT
api.interceptors.request.use((config) => {
    const token = Cookies.get('assobis_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Intercepteur réponse : gère les erreurs 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            Cookies.remove('assobis_token');
            if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// ========================
// Auth
// ========================
export const authAPI = {
    register: (data) => api.post('/api/auth/register', data),
    login: (data) => api.post('/api/auth/login', data),
    me: () => api.get('/api/auth/me'),
    changePassword: (data) => api.post('/api/auth/change-password', data),
};

// ========================
// Utilisateurs
// ========================
export const usersAPI = {
    getAll: (params) => api.get('/api/users', { params }),
    getById: (id) => api.get(`/api/users/${id}`),
    update: (id, data) => api.put(`/api/users/${id}`, data),
    updateSettings: (data) => api.put('/api/users/me/settings', data),
    deleteAccount: () => api.delete('/api/users/me'),
};

// ========================
// Projets
// ========================
export const projectsAPI = {
    getAll: (params) => api.get('/api/projects', { params }),
    getById: (id) => api.get(`/api/projects/${id}`),
    getByUser: (userId) => api.get(`/api/projects/user/${userId}`),
    create: (data) => api.post('/api/projects', data),
    update: (id, data) => api.put(`/api/projects/${id}`, data),
    delete: (id) => api.delete(`/api/projects/${id}`),
};

// ========================
// Associations
// ========================
export const associationsAPI = {
    getAll: (role) => api.get('/api/associations', { params: { role } }),
    create: (data) => api.post('/api/associations', data),
    updateStatus: (id, statut) => api.put(`/api/associations/${id}`, { statut }),
};

// ========================
// Messages
// ========================
export const messagesAPI = {
    getConversations: () => api.get('/api/messages'),
    getWith: (partnerId, params) => api.get(`/api/messages/${partnerId}`, { params }),
    send: (data) => api.post('/api/messages', data),
    upload: (formData) => api.post('/api/messages/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getNotifications: () => api.get('/api/messages/notifications'),
    markNotificationRead: (id) => api.put(`/api/messages/notifications/${id}/read`),
    markAllNotificationsRead: () => api.put('/api/messages/notifications/read-all'),
};

// ========================
// IA (Ollama / LLaMA)
// ========================
export const aiAPI = {
    generatePitch: (data) => api.post('/api/ai/pitch', data, { timeout: 60000 }),
    matchScore: (data) => api.post('/api/ai/match', data, { timeout: 60000 }),
    summary: (type, data) => api.post('/api/ai/summary', { type, data }, { timeout: 60000 }),
    suggestions: (data) => api.post('/api/ai/suggestions', data, { timeout: 60000 }),
    refine: (text, context) => api.post('/api/ai/refine', { text, context }, { timeout: 60000 }),
    generateProposal: (data) => api.post('/api/ai/proposal', data, { timeout: 60000 }),
};

// ========================
// ADMIN API
// ========================
export const adminAPI = {
    getStats: () => api.get('/api/admin/stats'),
    // Users
    getUsers: (page = 1, limit = 10, type = 'all') => api.get(`/api/admin/users?page=${page}&limit=${limit}&type=${type}`),
    createUser: (data) => api.post('/api/admin/users', data),
    updateUser: (id, data) => api.put(`/api/admin/users/${id}`, data),
    deleteUser: (id) => api.delete(`/api/admin/users/${id}`),
    // Projects
    getProjects: (page = 1, limit = 10) => api.get(`/api/admin/projects?page=${page}&limit=${limit}`),
    updateProject: (id, data) => api.put(`/api/admin/projects/${id}`, data),
    deleteProject: (id) => api.delete(`/api/admin/projects/${id}`),
};

export const sectorsAPI = {
    getAll: () => api.get('/api/sectors'),
    getSkills: (sectorId) => api.get(`/api/sectors/${sectorId}/skills`),
};

export default api;
