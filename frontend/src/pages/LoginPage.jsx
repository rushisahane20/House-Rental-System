import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Info,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && user) {
    const redirectPath =
      location.state?.from?.pathname || `/dashboard/${user.role}`;
    return <Navigate to={redirectPath} replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');

    try {
      const loggedInUser = await login({
        email: email.trim(),
        password,
        rememberMe,
      });
      const destination =
        location.state?.from?.pathname || `/dashboard/${loggedInUser.role}`;
      navigate(destination, { replace: true });
    } catch (error) {
      setServerError(error.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <div className="auth-card__logo">
            <Building2 size={24} aria-hidden="true" />
          </div>
          <h1 className="auth-card__title">Welcome Back to Rentify</h1>
          <p className="auth-card__subtitle">
            Log in to manage your bookings, saved homes, and profile.
          </p>
        </div>

        {serverError && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        {showForgotInfo && (
          <div className="auth-alert auth-alert--info" role="status">
            <Info size={18} aria-hidden="true" />
            <span>
              Password recovery emails are handled by Rentify Support. Contact{' '}
              <strong>rushisahane222@gmail.com</strong> to reset your account password.
            </span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="login-email" className="auth-label">
              Email Address
            </label>
            <div className="auth-input-wrap">
              <Mail size={17} className="auth-input-icon" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                className={`auth-input ${errors.email ? 'auth-input--error' : ''}`}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  if (serverError) setServerError('');
                }}
                required
              />
            </div>
            {errors.email && (
              <span className="auth-error-text">{errors.email}</span>
            )}
          </div>

          <div className="auth-field">
            <label htmlFor="login-password" className="auth-label">
              Password
            </label>
            <div className="auth-input-wrap">
              <Lock size={17} className="auth-input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-input auth-input--password ${
                  errors.password ? 'auth-input--error' : ''
                }`}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                  if (serverError) setServerError('');
                }}
                required
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && (
              <span className="auth-error-text">{errors.password}</span>
            )}
          </div>

          <div className="auth-options-row">
            <label className="auth-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              className="auth-link"
              onClick={() => setShowForgotInfo((prev) => !prev)}
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            className="btn btn--accent auth-submit"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="auth-spinner" aria-hidden="true" />
                Logging in...
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="auth-link">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}

export default LoginPage;
