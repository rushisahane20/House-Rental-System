import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  Save,
} from 'lucide-react';
import {
  resolveMediaUrl,
  updateTenantProfileForm,
  changeTenantPassword,
} from '../../services/tenantService';
import './ProfileForm.css';

function ProfileForm({ user, onProfileUpdated }) {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    resolveMediaUrl(user?.profileImage)
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [profileStatus, setProfileStatus] = useState(null);
  const [passwordStatus, setPasswordStatus] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const initials = (user?.name || 'T')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileStatus(null);

    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('phone', phone.trim());
      if (selectedFile) {
        formData.append('profileImage', selectedFile);
      }

      const data = await updateTenantProfileForm(formData);
      onProfileUpdated(data.user);
      setSelectedFile(null);
      setProfileStatus({
        type: 'success',
        text: data.message || 'Profile updated successfully.',
      });
    } catch (error) {
      setProfileStatus({ type: 'error', text: error.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordStatus(null);

    if (newPassword.length < 8) {
      setPasswordStatus({
        type: 'error',
        text: 'New password must be at least 8 characters long.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: 'error',
        text: 'New passwords do not match.',
      });
      return;
    }

    setSavingPassword(true);
    try {
      const data = await changeTenantPassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({
        type: 'success',
        text: data.message || 'Password updated successfully.',
      });
    } catch (error) {
      setPasswordStatus({ type: 'error', text: error.message });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="tenant-profile-grid">
      {/* Profile Details & Image Upload */}
      <form className="dash-card profile-panel" onSubmit={handleProfileSubmit}>
        <h2>Profile Information</h2>

        {profileStatus && (
          <div className={`profile-msg profile-msg--${profileStatus.type}`}>
            {profileStatus.type === 'success' ? (
              <CheckCircle2 size={17} aria-hidden="true" />
            ) : (
              <AlertCircle size={17} aria-hidden="true" />
            )}
            <span>{profileStatus.text}</span>
          </div>
        )}

        <div className="profile-upload-row">
          <div className="profile-upload-avatar">
            {previewUrl ? (
              <img src={previewUrl} alt={name || 'Profile'} />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div>
            <label htmlFor="tenant-avatar-upload" className="btn btn--outline">
              <Camera size={16} aria-hidden="true" />
              Upload Photo
            </label>
            <input
              id="tenant-avatar-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only-input"
            />
            <p className="profile-upload-hint">JPEG, PNG, or WEBP up to 5MB.</p>
          </div>
        </div>

        <div className="profile-panel__field">
          <label htmlFor="tenant-name">Full Name</label>
          <input
            id="tenant-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="profile-panel__field">
          <label htmlFor="tenant-email">Email Address</label>
          <input
            id="tenant-email"
            type="email"
            value={user?.email || ''}
            disabled
          />
        </div>

        <div className="profile-panel__field">
          <label htmlFor="tenant-phone">Mobile Number</label>
          <input
            id="tenant-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn--accent"
          disabled={savingProfile}
        >
          {savingProfile ? (
            <Loader2 size={17} className="auth-spinner" aria-hidden="true" />
          ) : (
            <Save size={17} aria-hidden="true" />
          )}
          Save Profile
        </button>
      </form>

      {/* Change Password */}
      <form className="dash-card profile-panel" onSubmit={handlePasswordSubmit}>
        <h2>Change Password</h2>

        {passwordStatus && (
          <div className={`profile-msg profile-msg--${passwordStatus.type}`}>
            {passwordStatus.type === 'success' ? (
              <CheckCircle2 size={17} aria-hidden="true" />
            ) : (
              <AlertCircle size={17} aria-hidden="true" />
            )}
            <span>{passwordStatus.text}</span>
          </div>
        )}

        <div className="profile-panel__field">
          <label htmlFor="tenant-cur-pw">Current Password</label>
          <input
            id="tenant-cur-pw"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>

        <div className="profile-panel__field">
          <label htmlFor="tenant-new-pw">New Password</label>
          <input
            id="tenant-new-pw"
            type="password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>

        <div className="profile-panel__field">
          <label htmlFor="tenant-conf-pw">Confirm New Password</label>
          <input
            id="tenant-conf-pw"
            type="password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn--primary"
          disabled={savingPassword}
        >
          {savingPassword ? (
            <Loader2 size={17} className="auth-spinner" aria-hidden="true" />
          ) : (
            <KeyRound size={17} aria-hidden="true" />
          )}
          Update Password
        </button>
      </form>
    </div>
  );
}

export default ProfileForm;
