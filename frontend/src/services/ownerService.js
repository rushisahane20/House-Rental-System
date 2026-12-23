import axios from 'axios';
import { API_ROOT_URL } from './api';

const ownerClient = axios.create({
  baseURL: API_ROOT_URL,
  withCredentials: true,
  timeout: 30000,
});

ownerClient.interceptors.response.use(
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

export const fetchOwnerDashboard = async () => {
  const { data } = await ownerClient.get('/owner/dashboard');
  return data;
};

export const fetchOwnerProperties = async (params = {}) => {
  const { data } = await ownerClient.get('/properties/my-properties', { params });
  return data;
};

export const fetchPropertyByIdApi = async (id) => {
  const { data } = await ownerClient.get(`/properties/${id}`);
  return data;
};

export const createPropertyListing = async (formData, onUploadProgress) => {
  const { data } = await ownerClient.post('/properties', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return data;
};

export const updatePropertyListing = async (id, formData, onUploadProgress) => {
  const { data } = await ownerClient.put(`/properties/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return data;
};

export const deletePropertyListing = async (id) => {
  const { data } = await ownerClient.delete(`/properties/${id}`);
  return data;
};

export const updatePropertyAvailability = async (id, availabilityStatus) => {
  const { data } = await ownerClient.patch(`/properties/${id}/status`, {
    availabilityStatus,
  });
  return data;
};

export const fetchOwnerBookingRequests = async () => {
  const { data } = await ownerClient.get('/owner/booking-requests');
  return data;
};

export const acceptOwnerBooking = async (bookingId) => {
  const { data } = await ownerClient.put(`/owner/bookings/${bookingId}/accept`);
  return data;
};

export const rejectOwnerBooking = async (bookingId) => {
  const { data } = await ownerClient.put(`/owner/bookings/${bookingId}/reject`);
  return data;
};

export const fetchOwnerRentals = async () => {
  const { data } = await ownerClient.get('/owner/rentals');
  return data;
};

export const fetchOwnerProfile = async () => {
  const { data } = await ownerClient.get('/owner/profile');
  return data;
};

export const updateOwnerProfileForm = async (formData) => {
  const { data } = await ownerClient.put('/owner/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const changeOwnerPassword = async (payload) => {
  const { data } = await ownerClient.post('/owner/change-password', payload);
  return data;
};
