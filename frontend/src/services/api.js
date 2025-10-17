import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (userData) => api.post('/auth/login', userData),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  getPlacedStudents: (params) => api.get('/auth/placed-students', { params }),
  getPlacedStudentsStats: (params) => api.get('/auth/placed-students/stats', { params }),
  getPlacementsWithRoles: (params) => api.get('/auth/placements-with-roles', { params }),
};

// Placement API
export const placementAPI = {
  getPlacements: (params) => api.get('/placements', { params }),
  getPlacementStats: (params) => api.get('/placements/stats', { params }),
  getPlacement: (id) => api.get(`/placements/${id}`),
  createPlacement: (data) => api.post('/placements', data),
  updatePlacement: (id, data) => api.put(`/placements/${id}`, data),
  deletePlacement: (id) => api.delete(`/placements/${id}`),
};

// Resource API
export const resourceAPI = {
  getResources: (params) => api.get('/resources', { params }),
  getResourceStats: () => api.get('/resources/stats'),
  getResource: (id) => api.get(`/resources/${id}`),
  createResource: (data) => api.post('/resources', data),
  updateResource: (id, data) => api.put(`/resources/${id}`, data),
  deleteResource: (id) => api.delete(`/resources/${id}`),
};

// Mentor Resume API
export const mentorResumeAPI = {
  getMentorResumes: (params) => api.get('/mentor-resumes', { params }),
  getMentorResume: (id) => api.get(`/mentor-resumes/${id}`),
  getMyResume: () => api.get('/mentor-resumes/my-resume'),
  uploadResume: (formData) => api.post('/mentor-resumes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateResume: (id, formData) => api.put(`/mentor-resumes/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteResume: (id) => api.delete(`/mentor-resumes/${id}`),
};

export default api;
