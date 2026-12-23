import axios from 'axios';
import { API_ROOT_URL } from './api';

const reviewClient = axios.create({
  baseURL: `${API_ROOT_URL}/reviews`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

reviewClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Unable to complete review request';
    const normalized = new Error(message);
    normalized.status = error.response?.status || 0;
    return Promise.reject(normalized);
  }
);

export const fetchPropertyReviews = async (propertyId) => {
  const { data } = await reviewClient.get(`/property/${propertyId}`);
  return data;
};

export const submitPropertyReview = async (propertyId, payload) => {
  const { data } = await reviewClient.post(`/property/${propertyId}`, payload);
  return data;
};

export const deletePropertyReview = async (reviewId) => {
  const { data } = await reviewClient.delete(`/${reviewId}`);
  return data;
};
