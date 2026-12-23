import axios from 'axios';
import { API_ROOT_URL } from './api';

const paymentClient = axios.create({
  baseURL: `${API_ROOT_URL}/payments`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

paymentClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Payment request failed';
    const normalized = new Error(message);
    normalized.status = error.response?.status || 0;
    return Promise.reject(normalized);
  }
);

export const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export const createPaymentOrder = async (bookingId) => {
  const { data } = await paymentClient.post('/create-order', { bookingId });
  return data;
};

export const verifyRazorpayPayment = async (payload) => {
  const { data } = await paymentClient.post('/verify', payload);
  return data;
};

export const recordPaymentFailure = async (payload) => {
  const { data } = await paymentClient.post('/failure', payload);
  return data;
};
