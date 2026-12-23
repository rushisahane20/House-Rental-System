import { useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import './AdminModals.css';

export function UserEditModal({ user, mode = 'view', onClose, onSave }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [role, setRole] = useState(user?.role || 'tenant');
  const [accountStatus, setAccountStatus] = useState(
    user?.accountStatus || 'Active'
  );
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(user._id, { name, email, phone, role, accountStatus });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="confirm-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="confirm-card__close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <h2>{mode === 'edit' ? 'Edit User' : 'User Details'}</h2>

        {mode === 'view' ? (
          <div className="owner-detail-rows">
            <div><span>User ID</span><strong>{user._id}</strong></div>
            <div><span>Full Name</span><strong>{user.name}</strong></div>
            <div><span>Email</span><strong>{user.email}</strong></div>
            <div><span>Phone</span><strong>{user.phone}</strong></div>
            <div><span>Role</span><strong style={{ textTransform: 'capitalize' }}>{user.role}</strong></div>
            <div><span>Account Status</span><strong>{user.accountStatus || 'Active'}</strong></div>
            {user.role === 'owner' && (
              <div><span>Verification</span><strong>{user.verificationStatus || 'Pending'}</strong></div>
            )}
            <div>
              <span>Registered</span>
              <strong>{new Date(user.createdAt).toLocaleDateString('en-IN')}</strong>
            </div>
          </div>
        ) : (
          <form className="admin-modal__form" onSubmit={handleSubmit}>
            <label>
              Full Name
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Phone
              <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </label>
            <div className="admin-modal__row">
              <label>
                Role
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="tenant">Tenant</option>
                  <option value="owner">Owner</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label>
                Account Status
                <select value={accountStatus} onChange={(e) => setAccountStatus(e.target.value)}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
            </div>
            <div className="admin-modal__actions">
              <button type="button" className="btn btn--outline" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn--accent" disabled={saving}>
                {saving ? <Loader2 size={16} className="auth-spinner" /> : <Save size={16} />}
                Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function PropertyEditModal({ property, onClose, onSave }) {
  const [title, setTitle] = useState(property?.title || '');
  const [rent, setRent] = useState(property?.rent ?? property?.price ?? '');
  const [location, setLocation] = useState(property?.location || '');
  const [availabilityStatus, setAvailabilityStatus] = useState(
    property?.availabilityStatus || 'Available'
  );
  const [approvalStatus, setApprovalStatus] = useState(
    property?.approvalStatus || 'Pending'
  );
  const [saving, setSaving] = useState(false);

  if (!property) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(property._id, {
        title,
        rent: Number(rent),
        location,
        availabilityStatus,
        approvalStatus,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="confirm-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="confirm-card__close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h2>Edit Property</h2>
        <form className="admin-modal__form" onSubmit={handleSubmit}>
          <label>
            Property Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Location
            <input value={location} onChange={(e) => setLocation(e.target.value)} required />
          </label>
          <label>
            Monthly Rent (₹)
            <input type="number" min="1000" value={rent} onChange={(e) => setRent(e.target.value)} required />
          </label>
          <div className="admin-modal__row">
            <label>
              Availability
              <select value={availabilityStatus} onChange={(e) => setAvailabilityStatus(e.target.value)}>
                <option value="Available">Available</option>
                <option value="Rented">Rented</option>
              </select>
            </label>
            <label>
              Approval Status
              <select value={approvalStatus} onChange={(e) => setApprovalStatus(e.target.value)}>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </label>
          </div>
          <div className="admin-modal__actions">
            <button type="button" className="btn btn--outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn--accent" disabled={saving}>
              {saving ? <Loader2 size={16} className="auth-spinner" /> : <Save size={16} />}
              Update Property
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
