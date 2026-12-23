import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  Save,
  Calendar,
} from 'lucide-react';
import { resolveMediaUrl } from '../../services/tenantService';
import {
  updateOwnerProfileForm,
  changeOwnerPassword,
} from '../../services/ownerService';
import '../dashboard/ProfileForm.css';

function OwnerProfileForm({ user, onProfileUpdated }) {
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

  const initials = (user?.name || 'O')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Recently joined';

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

      const data = await updateOwnerProfileForm(formData);
      onProfileUpdated(data.user);
      setSelectedFile(null);
      setProfileStatus({
        type: 'success',
        text: data.message || 'Owner profile updated successfully.',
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
      const data = await changeOwnerPassword({ currentPassword, newPassword });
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
      <form className="dash-card profile-panel" onSubmit={handleProfileSubmit}>
        <h2>Owner Profile Details</h2>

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
              <img src={previewUrl} alt={name || 'Owner'} />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div>
            <label htmlFor="owner-avatar-upload" className="btn btn--outline">
              <Camera size={16} aria-hidden="true" />
              Upload Photo
            </label>
            <input
              id="owner-avatar-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only-input"
            />
            <p className="profile-upload-hint">
              <Calendar size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              Account created {memberSince}
            </p>
          </div>
        </div>

        <div className="profile-panel__field">
          <label htmlFor="owner-name">Full Name</label>
          <input
            id="owner-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="profile-panel__field">
          <label htmlFor="owner-email">Email Address</label>
          <input id="owner-email" type="email" value={user?.email || ''} disabled />
        </div>

        <div className="profile-panel__field">
          <label htmlFor="owner-phone">Phone Number</label>
          <input
            id="owner-phone"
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
          <label htmlFor="owner-cur-pw">Current Password</label>
          <input
            id="owner-cur-pw"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>

        <div className="profile-panel__field">
          <label htmlFor="owner-new-pw">New Password</label>
          <input
            id="owner-new-pw"
            type="password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>

        <div className="profile-panel__field">
          <label htmlFor="owner-conf-pw">Confirm New Password</label>
          <input
            id="owner-conf-pw"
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

export default OwnerProfileForm;
