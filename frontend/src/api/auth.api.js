import api from './axios.js';

export const registerRequest = (payload) => api.post('/auth/register', payload);
export const loginRequest = (payload) => api.post('/auth/login', payload);
export const getMeRequest = () => api.get('/auth/me');
export const updateProfileRequest = (payload) => api.put('/users/profile', payload);
