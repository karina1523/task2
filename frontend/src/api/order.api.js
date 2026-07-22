import api from './axios.js';

export const createOrderRequest = (payload) => api.post('/orders', payload);
export const getMyOrdersRequest = () => api.get('/orders/my');
export const getAllOrdersRequest = (params) => api.get('/orders', { params });
export const updateOrderStatusRequest = (id, status) => api.patch(`/orders/${id}/status`, { status });
