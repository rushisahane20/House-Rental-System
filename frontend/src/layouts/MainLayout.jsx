import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import './MainLayout.css';

function MainLayout() {
  const { notification, clearNotification } = useAuth();

  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(clearNotification, 4500);
    return () => clearTimeout(timer);
  }, [notification, clearNotification]);

  return (
    <div className="main-layout">
      <Navbar />

      {notification && (
        <div
          className={`auth-toast auth-toast--${notification.type}`}
          role="status"
          aria-live="polite"
        >
          {notification.type === 'success' ? (
            <CheckCircle2 size={18} aria-hidden="true" />
          ) : (
            <AlertCircle size={18} aria-hidden="true" />
          )}
          <span>{notification.message}</span>
          <button
            type="button"
            className="auth-toast__close"
            onClick={clearNotification}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <main className="main-layout__content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;
