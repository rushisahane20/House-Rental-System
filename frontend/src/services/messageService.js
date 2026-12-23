import axios from 'axios';
import { API_ROOT_URL } from './api';

const messageClient = axios.create({
  baseURL: `${API_ROOT_URL}/messages`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

messageClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Unable to complete messaging request';
    const normalized = new Error(message);
    normalized.status = error.response?.status || 0;
    return Promise.reject(normalized);
  }
);

export const fetchConversations = async () => {
  const { data } = await messageClient.get('/conversations');
  return data;
};

export const fetchConversationMessages = async (conversationKey) => {
  const { data } = await messageClient.get(`/conversation/${conversationKey}`);
  return data;
};

export const sendChatMessage = async (payload) => {
  const { data } = await messageClient.post('/', payload);
  return data;
};
