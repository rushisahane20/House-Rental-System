import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  registerUser,
  loginUser,
  logoutUser,
  fetchCurrentUser,
  updateUserProfile,
  changeUserPassword,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
  }, []);

  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
      return data.user;
    } catch (error) {
      setUser(null);
      if (error.status === 401 && error.message?.toLowerCase().includes('expired')) {
        showNotification('error', 'Your session has expired. Please log in again.');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const register = useCallback(
    async (payload) => {
      const data = await registerUser(payload);
      setUser(data.user);
      showNotification('success', data.message || 'Account created successfully.');
      return data.user;
    },
    [showNotification]
  );

  const login = useCallback(
    async (payload) => {
      const data = await loginUser(payload);
      setUser(data.user);
      showNotification('success', data.message || 'Welcome back!');
      return data.user;
    },
    [showNotification]
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      showNotification('success', 'You have been logged out.');
    }
  }, [showNotification]);

  const updateProfile = useCallback(
    async (payload) => {
      const data = await updateUserProfile(payload);
      setUser(data.user);
      showNotification('success', data.message || 'Profile updated.');
      return data.user;
    },
    [showNotification]
  );

  const changePassword = useCallback(
    async (payload) => {
      const data = await changeUserPassword(payload);
      showNotification('success', data.message || 'Password updated.');
      return data;
    },
    [showNotification]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      notification,
      showNotification,
      clearNotification,
      refreshUser,
      register,
      login,
      logout,
      updateProfile,
      changePassword,
    }),
    [
      user,
      loading,
      notification,
      showNotification,
      clearNotification,
      refreshUser,
      register,
      login,
      logout,
      updateProfile,
      changePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
