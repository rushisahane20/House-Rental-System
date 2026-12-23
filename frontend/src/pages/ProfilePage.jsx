import { useState } from 'react';
import {
  Mail,
  Phone,
  Shield,
  Calendar,
  Pencil,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './ProfilePage.css';

function ProfilePage() {
  const { user, updateProfile, changePassword } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const initials = (user?.name || 'R')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Recently joined';

  const handleProfileUpdate = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);

    try {
      await updateProfile({ name, phone, profileImage });
      setStatusMessage({
        type: 'success',
        text: 'Your profile details have been updated.',
      });
      setActiveTab('overview');
    } catch (error) {
      setStatusMessage({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setStatusMessage(null);

    if (newPassword.length < 8) {
      setStatusMessage({
        type: 'error',
        text: 'New password must be at least 8 characters long.',
      });
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setStatusMessage({
        type: 'error',
        text: 'New passwords do not match.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setStatusMessage({
        type: 'success',
        text: 'Your password has been changed successfully.',
      });
      setActiveTab('overview');
    } catch (error) {
      setStatusMessage({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="profile-page">
      <div className="container">
        <div className="profile-shell">
          <div className="profile-hero">
            <div className="profile-avatar">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.name} />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            <div className="profile-hero__info">
              <span className="profile-role-badge">
                <Shield size={13} aria-hidden="true" />
                {user?.role}
              </span>
              <h1>{user?.name}</h1>
              <p>{user?.email}</p>
            </div>

            <div className="profile-hero__actions">
              <button
                type="button"
                className={`btn ${
                  activeTab === 'edit' ? 'btn--accent' : 'btn--outline'
                }`}
                onClick={() => {
                  setStatusMessage(null);
                  setActiveTab(activeTab === 'edit' ? 'overview' : 'edit');
                }}
              >
                <Pencil size={16} aria-hidden="true" />
                Edit Profile
              </button>
              <button
                type="button"
                className={`btn ${
                  activeTab === 'password' ? 'btn--accent' : 'btn--outline'
                }`}
                onClick={() => {
                  setStatusMessage(null);
                  setActiveTab(
                    activeTab === 'password' ? 'overview' : 'password'
                  );
                }}
              >
                <KeyRound size={16} aria-hidden="true" />
                Change Password
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`profile-alert profile-alert--${statusMessage.type}`}
              role="status"
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <AlertCircle size={18} aria-hidden="true" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="profile-details-grid">
              <div className="profile-info-card">
                <UserIcon size={19} aria-hidden="true" />
                <div>
                  <span>Full Name</span>
                  <strong>{user?.name}</strong>
                </div>
              </div>

              <div className="profile-info-card">
                <Mail size={19} aria-hidden="true" />
                <div>
                  <span>Email Address</span>
                  <strong>{user?.email}</strong>
                </div>
              </div>

              <div className="profile-info-card">
                <Phone size={19} aria-hidden="true" />
                <div>
                  <span>Phone Number</span>
                  <strong>{user?.phone}</strong>
                </div>
              </div>

              <div className="profile-info-card">
                <Shield size={19} aria-hidden="true" />
                <div>
                  <span>Account Role</span>
                  <strong style={{ textTransform: 'capitalize' }}>
                    {user?.role}
                  </strong>
                </div>
              </div>

              <div className="profile-info-card">
                <Calendar size={19} aria-hidden="true" />
                <div>
                  <span>Member Since</span>
                  <strong>{formattedDate}</strong>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'edit' && (
            <form className="profile-form" onSubmit={handleProfileUpdate}>
              <h2>Edit Profile Information</h2>
              <div className="profile-form__grid">
                <div className="profile-form__field">
                  <label htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="profile-form__field">
                  <label htmlFor="prof-phone">Mobile Number</label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="profile-form__field">
                <label htmlFor="prof-image">Profile Image URL (optional)</label>
                <input
                  id="prof-image"
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                />
              </div>

              <div className="profile-form__actions">
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => setActiveTab('overview')}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--accent"
                  disabled={submitting}
                >
                  {submitting && (
                    <Loader2 size={16} className="auth-spinner" aria-hidden="true" />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {activeTab === 'password' && (
            <form className="profile-form" onSubmit={handlePasswordChange}>
              <h2>Change Password</h2>
              <div className="profile-form__field">
                <label htmlFor="prof-current-pw">Current Password</label>
                <input
                  id="prof-current-pw"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="profile-form__grid">
                <div className="profile-form__field">
                  <label htmlFor="prof-new-pw">New Password</label>
                  <input
                    id="prof-new-pw"
                    type="password"
                    placeholder="Min. 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="profile-form__field">
                  <label htmlFor="prof-confirm-pw">Confirm New Password</label>
                  <input
                    id="prof-confirm-pw"
                    type="password"
                    placeholder="Re-enter new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="profile-form__actions">
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => setActiveTab('overview')}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--accent"
                  disabled={submitting}
                >
                  {submitting && (
                    <Loader2 size={16} className="auth-spinner" aria-hidden="true" />
                  )}
                  Update Password
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProfilePage;
