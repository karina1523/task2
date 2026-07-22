import api from './axios.js';

export const getAllUsersRequest = (params) => api.get('/users', { params });
export const updateUserRoleRequest = (id, role) => api.patch(`/users/${id}/role`, { role });
export const toggleUserStatusRequest = (id) => api.patch(`/users/${id}/status`);
export const deleteUserRequest = (id) => api.delete(`/users/${id}`);
