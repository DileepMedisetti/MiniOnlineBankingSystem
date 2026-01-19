import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:9090/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// User
export const registerUser = (data) => api.post('/users/register', data);
export const loginUser = (data) => api.post('/users/login', data);

// Transactions
export const depositMoney = (data) => api.post('/transactions/deposit', data);
export const transferMoney = (data) => api.post('/transactions/transfer', data);
export const contactPay = (data) => api.post('/transactions/contact-pay', data);
export const checkBalance = (data) => api.post('/transactions/balance', data);
export const getHistory = (accNum) => api.get(`/transactions/history/${accNum}`);

// Admin
export const adminLogin = (data) => api.post('/admin/login', data);
export const getAdminDashboard = () => api.get('/admin/dashboard');
export const getAllUsers = () => api.get('/admin/users');
export const toggleUserStatus = (id) => api.put(`/admin/users/${id}/toggle-status`);
export const resetUserPin = (id) => api.put(`/admin/users/${id}/reset-pin`);

export default api;
