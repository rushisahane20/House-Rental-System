import axios from 'axios';
import { API_ROOT_URL } from './api';

const maintenanceClient = axios.create({
  baseURL: `${API_ROOT_URL}/maintenance`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

maintenanceClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Unable to complete maintenance request';
    const normalized = new Error(message);
    normalized.status = error.response?.status || 0;
    return Promise.reject(normalized);
  }
);

export const createMaintenanceTicket = async (payload) => {
  const { data } = await maintenanceClient.post('/', payload);
  return data;
};

export const fetchTenantMaintenance = async () => {
  const { data } = await maintenanceClient.get('/tenant');
  return data;
};

export const fetchOwnerMaintenance = async () => {
  const { data } = await maintenanceClient.get('/owner');
  return data;
};

export const updateMaintenanceTicketStatus = async (id, payload) => {
  const { data } = await maintenanceClient.patch(`/${id}/status`, payload);
  return data;
};
