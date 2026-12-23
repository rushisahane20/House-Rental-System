import axios from 'axios';
import { API_ROOT_URL } from './api';
import heroHouseImg from '../assets/images/hero-house.jpg';
import property1Img from '../assets/images/property-1.jpg';
import property2Img from '../assets/images/property-2.jpg';
import property3Img from '../assets/images/property-3.jpg';
import property4Img from '../assets/images/property-4.jpg';
import property5Img from '../assets/images/property-5.jpg';
import property6Img from '../assets/images/property-6.jpg';

const SERVER_ORIGIN = API_ROOT_URL.replace(/\/api\/?$/, '');

const PROPERTY_IMAGE_MAP = {
  'hero-house': heroHouseImg,
  'property-1': property1Img,
  'property-2': property2Img,
  'property-3': property3Img,
  'property-4': property4Img,
  'property-5': property5Img,
  'property-6': property6Img,
};

export const resolveMediaUrl = (value) => {
  if (!value) return '';
  if (PROPERTY_IMAGE_MAP[value]) return PROPERTY_IMAGE_MAP[value];
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  if (value.startsWith('/uploads/')) return `${SERVER_ORIGIN}${value}`;
  return value;
};

export const resolvePropertyImage = (property) => {
  if (!property) return property1Img;
  const resolved = resolveMediaUrl(property.image);
  return resolved || property1Img;
};

const client = axios.create({
  baseURL: API_ROOT_URL,
  withCredentials: true,
  timeout: 15000,
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    const normalizedError = new Error(message);
    normalizedError.status = error.response?.status || 0;
    return Promise.reject(normalizedError);
  }
);

export const fetchPublicProperties = async (params = {}) => {
  const { data } = await client.get('/properties', {
    params: { limit: 50, ...params },
  });
  return data;
};

export const fetchTenantDashboard = async () => {
  const { data } = await client.get('/tenant/dashboard');
  return data;
};

export const fetchMyBookings = async () => {
  const { data } = await client.get('/bookings/my-bookings');
  return data;
};

export const createPropertyBooking = async (payload) => {
  const { data } = await client.post('/bookings', payload);
  return data;
};

export const cancelTenantBooking = async (bookingId) => {
  const { data } = await client.put(`/bookings/${bookingId}/cancel`);
  return data;
};

export const fetchTenantFavourites = async () => {
  const { data } = await client.get('/tenant/favourites');
  return data;
};

export const addFavouriteProperty = async (propertyId) => {
  const { data } = await client.post(`/favourites/${propertyId}`);
  return data;
};

export const removeFavouriteProperty = async (propertyId) => {
  const { data } = await client.delete(`/favourites/${propertyId}`);
  return data;
};

export const fetchNotifications = async () => {
  const { data } = await client.get('/notifications');
  return data;
};

export const markNotificationRead = async (notificationId) => {
  const { data } = await client.put(`/notifications/${notificationId}/read`);
  return data;
};

export const markAllNotificationsRead = async () => {
  const { data } = await client.put('/notifications/read-all');
  return data;
};

export const updateTenantProfileForm = async (formData) => {
  const { data } = await client.put('/tenant/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const changeTenantPassword = async (payload) => {
  const { data } = await client.post('/tenant/change-password', payload);
  return data;
};
