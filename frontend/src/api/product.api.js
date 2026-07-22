import api from './axios.js';

export const getProductsRequest = (params) => api.get('/products', { params });
export const getProductRequest = (id) => api.get(`/products/${id}`);
export const createProductRequest = (payload) => api.post('/products', payload);
export const updateProductRequest = (id, payload) => api.put(`/products/${id}`, payload);
export const deleteProductRequest = (id) => api.delete(`/products/${id}`);
