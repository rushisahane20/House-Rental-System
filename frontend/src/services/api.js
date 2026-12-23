import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const API_ROOT_URL = API_BASE_URL.replace(/\/v1\/?$/, '');

const createApiClient = (baseURL) => {
  const client = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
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

  return client;
};

const api = createApiClient(API_BASE_URL);
export const authApi = createApiClient(`${API_ROOT_URL}/auth`);

export default api;
