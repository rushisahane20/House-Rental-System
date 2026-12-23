import axios from 'axios';
import { API_ROOT_URL } from './api';

const adminClient = axios.create({
  baseURL: `${API_ROOT_URL}/admin`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

adminClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    const normalized = new Error(message);
    normalized.status = error.response?.status || 0;
    return Promise.reject(normalized);
  }
);

export const fetchAdminDashboard = async () => {
  const { data } = await adminClient.get('/dashboard');
  return data;
};

export const fetchAdminAnalytics = async () => {
  const { data } = await adminClient.get('/analytics');
  return data;
};

export const fetchAdminUsers = async (params = {}) => {
  const { data } = await adminClient.get('/users', { params });
  return data;
};

export const updateAdminUser = async (id, payload) => {
  const { data } = await adminClient.put(`/users/${id}`, payload);
  return data;
};

export const toggleAdminUserStatus = async (id, accountStatus) => {
  const { data } = await adminClient.patch(`/users/${id}/status`, {
    accountStatus,
  });
  return data;
};

export const deleteAdminUser = async (id) => {
  const { data } = await adminClient.delete(`/users/${id}`);
  return data;
};

export const fetchAdminOwners = async (params = {}) => {
  const { data } = await adminClient.get('/owners', { params });
  return data;
};

export const verifyAdminOwner = async (id) => {
  const { data } = await adminClient.patch(`/owners/${id}/verify`);
  return data;
};

export const rejectAdminOwner = async (id) => {
  const { data } = await adminClient.patch(`/owners/${id}/reject`);
  return data;
};

export const fetchAdminProperties = async (params = {}) => {
  const { data } = await adminClient.get('/properties', { params });
  return data;
};

export const updateAdminProperty = async (id, payload) => {
  const { data } = await adminClient.put(`/properties/${id}`, payload);
  return data;
};

export const approveAdminProperty = async (id) => {
  const { data } = await adminClient.patch(`/properties/${id}/approve`);
  return data;
};

export const rejectAdminProperty = async (id, reason = '') => {
  const { data } = await adminClient.patch(`/properties/${id}/reject`, {
    reason,
  });
  return data;
};

export const deleteAdminProperty = async (id) => {
  const { data } = await adminClient.delete(`/properties/${id}`);
  return data;
};

export const fetchAdminBookings = async (params = {}) => {
  const { data } = await adminClient.get('/bookings', { params });
  return data;
};

export const updateAdminBookingStatus = async (id, status) => {
  const { data } = await adminClient.patch(`/bookings/${id}/status`, {
    status,
  });
  return data;
};
