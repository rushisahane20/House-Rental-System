import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Building2,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Home,
  KeyRound,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s()-]{10,15}$/;

function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'tenant',
    acceptTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={`/dashboard/${user.role}`} replace />;
  }

  const validate = () => {
    const nextErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }

    if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!PHONE_REGEX.test(formData.phone.trim())) {
      nextErrors.phone = 'Enter a valid mobile number (10–15 digits).';
    }

    if (formData.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    }

    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!formData.acceptTerms) {
      nextErrors.acceptTerms = 'You must agree to the Terms and Conditions.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');

    try {
      const createdUser = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        role: formData.role,
      });
      navigate(`/dashboard/${createdUser.role}`, { replace: true });
    } catch (error) {
      setServerError(error.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card auth-card--wide">
        <div className="auth-card__header">
          <div className="auth-card__logo">
            <Building2 size={24} aria-hidden="true" />
          </div>
          <h1 className="auth-card__title">Create Your Rentify Account</h1>
          <p className="auth-card__subtitle">
            Join thousands of verified tenants and property owners.
          </p>
        </div>

        {serverError && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="reg-name" className="auth-label">
              Full Name
            </label>
            <div className="auth-input-wrap">
              <User size={17} className="auth-input-icon" aria-hidden="true" />
              <input
                id="reg-name"
                type="text"
                className={`auth-input ${errors.name ? 'auth-input--error' : ''}`}
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
              />
            </div>
            {errors.name && <span className="auth-error-text">{errors.name}</span>}
          </div>

          <div className="auth-row">
            <div className="auth-field">
              <label htmlFor="reg-email" className="auth-label">
                Email Address
              </label>
              <div className="auth-input-wrap">
                <Mail size={17} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="reg-email"
                  type="email"
                  className={`auth-input ${errors.email ? 'auth-input--error' : ''}`}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  required
                />
              </div>
              {errors.email && (
                <span className="auth-error-text">{errors.email}</span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-phone" className="auth-label">
                Mobile Number
              </label>
              <div className="auth-input-wrap">
                <Phone size={17} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="reg-phone"
                  type="tel"
                  className={`auth-input ${errors.phone ? 'auth-input--error' : ''}`}
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  required
                />
              </div>
              {errors.phone && (
                <span className="auth-error-text">{errors.phone}</span>
              )}
            </div>
          </div>

          <div className="auth-row">
            <div className="auth-field">
              <label htmlFor="reg-password" className="auth-label">
                Password
              </label>
              <div className="auth-input-wrap">
                <Lock size={17} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`auth-input auth-input--password ${
                    errors.password ? 'auth-input--error' : ''
                  }`}
                  placeholder="Min. 8 characters"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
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

            <div className="auth-field">
              <label htmlFor="reg-confirm-password" className="auth-label">
                Confirm Password
              </label>
              <div className="auth-input-wrap">
                <Lock size={17} className="auth-input-icon" aria-hidden="true" />
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className={`auth-input auth-input--password ${
                    errors.confirmPassword ? 'auth-input--error' : ''
                  }`}
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    handleChange('confirmPassword', e.target.value)
                  }
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="auth-error-text">{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          <div className="auth-field">
            <span className="auth-label">Account Type</span>
            <div className="auth-role-grid">
              <button
                type="button"
                className={`auth-role-option ${
                  formData.role === 'tenant' ? 'auth-role-option--active' : ''
                }`}
                onClick={() => handleChange('role', 'tenant')}
                aria-pressed={formData.role === 'tenant'}
              >
                <Home size={20} aria-hidden="true" />
                <div>
                  <strong>Tenant</strong>
                  <span>Find &amp; rent homes</span>
                </div>
              </button>

              <button
                type="button"
                className={`auth-role-option ${
                  formData.role === 'owner' ? 'auth-role-option--active' : ''
                }`}
                onClick={() => handleChange('role', 'owner')}
                aria-pressed={formData.role === 'owner'}
              >
                <KeyRound size={20} aria-hidden="true" />
                <div>
                  <strong>Property Owner</strong>
                  <span>List &amp; manage rentals</span>
                </div>
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-checkbox">
              <input
                type="checkbox"
                checked={formData.acceptTerms}
                onChange={(e) => handleChange('acceptTerms', e.target.checked)}
              />
              <span>
                I agree to the{' '}
                <Link to="/about" className="auth-link">
                  Terms and Conditions
                </Link>{' '}
                and Privacy Policy.
              </span>
            </label>
            {errors.acceptTerms && (
              <span className="auth-error-text">{errors.acceptTerms}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn--accent auth-submit"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="auth-spinner" aria-hidden="true" />
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}

export default RegisterPage;
