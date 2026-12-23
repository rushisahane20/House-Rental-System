import { authApi } from './api';

export const registerUser = async (payload) => {
  const { data } = await authApi.post('/register', payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await authApi.post('/login', payload);
  return data;
};

export const logoutUser = async () => {
  const { data } = await authApi.post('/logout');
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await authApi.get('/me');
  return data;
};

export const updateUserProfile = async (payload) => {
  const { data } = await authApi.put('/profile', payload);
  return data;
};

export const changeUserPassword = async (payload) => {
  const { data } = await authApi.put('/change-password', payload);
  return data;
};
