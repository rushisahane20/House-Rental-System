import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Building2,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Eye,
  Pencil,
  Trash2,
  ShieldCheck,
  XCircle,
  Power,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNavbar from '../components/admin/AdminNavbar';
import StatCard from '../components/dashboard/StatCard';
import ConfirmModal from '../components/dashboard/ConfirmModal';
import {
  MonthlyTrendsChart,
  PropertyTypePieChart,
  SimpleBarChart,
} from '../components/admin/AdminCharts';
import {
  UserEditModal,
  PropertyEditModal,
} from '../components/admin/AdminModals';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  resolveMediaUrl,
  resolvePropertyImage,
} from '../services/tenantService';
import {
  fetchAdminDashboard,
  fetchAdminAnalytics,
  fetchAdminUsers,
  updateAdminUser,
  toggleAdminUserStatus,
  deleteAdminUser,
  fetchAdminOwners,
  verifyAdminOwner,
  rejectAdminOwner,
  fetchAdminProperties,
  updateAdminProperty,
  approveAdminProperty,
  rejectAdminProperty,
  deleteAdminProperty,
  fetchAdminBookings,
  updateAdminBookingStatus,
} from '../services/adminService';
import { exportToCsv } from '../utils/csvExport';
import './TenantDashboardPage.css';
import './OwnerDashboardPage.css';
import './AdminDashboardPage.css';

const ADMIN_TITLES = {
  overview: 'Admin Dashboard',
  users: 'Manage Users',
  owners: 'Manage Property Owners',
  properties: 'Manage Properties',
  bookings: 'Manage Bookings',
  approvals: 'Property Approvals',
  analytics: 'Reports & Analytics',
  settings: 'Admin Settings',
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

function AdminDashboardPage({ section = 'overview' }) {
  const { user, logout, showNotification, updateProfile, changePassword } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Overview
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOwners: 0,
    totalProperties: 0,
    pendingApprovals: 0,
    totalBookings: 0,
    confirmedBookings: 0,
  });
  const [overviewCharts, setOverviewCharts] = useState({
    monthlyTrends: [],
    propertiesByType: [],
  });
  const [analyticsData, setAnalyticsData] = useState({
    monthlyTrends: [],
    propertiesByType: [],
    bookingsByStatus: [],
    usersByRole: [],
  });

  // Data Lists
  const [usersList, setUsersList] = useState([]);
  const [usersPagination, setUsersPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [ownersList, setOwnersList] = useState([]);
  const [propertiesList, setPropertiesList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('');
  const [userDateFrom, setUserDateFrom] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [propApprovalFilter, setPropApprovalFilter] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('');

  // Modals
  const [userModal, setUserModal] = useState(null);
  const [propEditModal, setPropEditModal] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Admin Settings Form
  const [adminName, setAdminName] = useState(user?.name || '');
  const [adminPhone, setAdminPhone] = useState(user?.phone || '');
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const notifPromise = fetchNotifications();

      if (section === 'overview') {
        const [dash, notif] = await Promise.all([
          fetchAdminDashboard(),
          notifPromise,
        ]);
        setStats(dash.stats);
        setOverviewCharts(dash.charts || { monthlyTrends: [], propertiesByType: [] });
        setPropertiesList(dash.pendingProperties || []);
        setBookingsList(dash.recentBookings || []);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'users') {
        const [res, notif] = await Promise.all([
          fetchAdminUsers({
            search: searchQuery,
            status: userStatusFilter,
            dateFrom: userDateFrom,
            page: userPage,
            limit: 8,
          }),
          notifPromise,
        ]);
        setUsersList(res.users || []);
        setUsersPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'owners') {
        const [res, notif] = await Promise.all([
          fetchAdminOwners({ search: searchQuery }),
          notifPromise,
        ]);
        setOwnersList(res.owners || []);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'properties' || section === 'approvals') {
        const [res, notif] = await Promise.all([
          fetchAdminProperties({
            search: searchQuery,
            approvalStatus:
              section === 'approvals' ? 'Pending' : propApprovalFilter,
          }),
          notifPromise,
        ]);
        setPropertiesList(res.properties || []);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'bookings') {
        const [res, notif] = await Promise.all([
          fetchAdminBookings({ status: bookingStatusFilter }),
          notifPromise,
        ]);
        setBookingsList(res.bookings || []);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'analytics') {
        const [res, notif] = await Promise.all([
          fetchAdminAnalytics(),
          notifPromise,
        ]);
        setAnalyticsData(res);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else {
        const notif = await notifPromise;
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      }
    } catch (err) {
      setError(err.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [
    section,
    searchQuery,
    userStatusFilter,
    userDateFrom,
    userPage,
    propApprovalFilter,
    bookingStatusFilter,
  ]);

  useEffect(() => {
    loadData();
  }, [loadData, location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleToggleUserStatus = async (targetUser) => {
    const nextStatus =
      targetUser.accountStatus === 'Inactive' ? 'Active' : 'Inactive';
    try {
      await toggleAdminUserStatus(targetUser._id, nextStatus);
      showNotification('success', `User ${nextStatus === 'Active' ? 'activated' : 'deactivated'}.`);
      await loadData();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleVerifyOwner = async (ownerId) => {
    try {
      await verifyAdminOwner(ownerId);
      showNotification('success', 'Owner verified successfully.');
      await loadData();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleRejectOwner = async (ownerId) => {
    try {
      await rejectAdminOwner(ownerId);
      showNotification('success', 'Owner verification rejected.');
      await loadData();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleApproveProperty = async (propId) => {
    try {
      await approveAdminProperty(propId);
      showNotification('success', 'Property approved and published.');
      await loadData();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleRejectProperty = async (propId) => {
    try {
      await rejectAdminProperty(propId, 'Did not meet verification guidelines.');
      showNotification('success', 'Property rejected.');
      await loadData();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleBookingStatusChange = async (bookingId, status) => {
    try {
      await updateAdminBookingStatus(bookingId, status);
      showNotification('success', `Booking marked as ${status}.`);
      await loadData();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmState) return;
    setActionLoading(true);
    try {
      if (confirmState.type === 'delete-user') {
        await deleteAdminUser(confirmState.target._id);
        showNotification('success', 'User deleted.');
      } else if (confirmState.type === 'delete-property') {
        await deleteAdminProperty(confirmState.target._id);
        showNotification('success', 'Property deleted.');
      }
      setConfirmState(null);
      await loadData();
    } catch (err) {
      showNotification('error', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAdminProfileSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name: adminName, phone: adminPhone });
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleAdminPwSave = async (e) => {
    e.preventDefault();
    try {
      await changePassword({ currentPassword: curPw, newPassword: newPw });
      setCurPw('');
      setNewPw('');
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  return (
    <div className="tenant-dash-shell">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="tenant-dash-main">
        <AdminNavbar
          title={ADMIN_TITLES[section] || 'Admin Dashboard'}
          user={user}
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onOpenSidebar={() => setSidebarOpen(true)}
          onLogout={handleLogout}
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setUserPage(1);
          }}
        />

        <main className="tenant-dash-content">
          {error && (
            <div className="dash-error-banner" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
              <button type="button" className="btn btn--outline" onClick={loadData}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="dash-loading" role="status">
              <Loader2 size={28} className="auth-spinner" aria-hidden="true" />
              <span>Loading admin panel...</span>
            </div>
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {section === 'overview' && (
                <div className="dash-stack">
                  <section className="dash-welcome">
                    <div>
                      <h2>Welcome to Rentify Admin Panel</h2>
                      <p>
                        Monitor platform growth, approve property listings,
                        verify owners, and manage bookings in real time.
                      </p>
                    </div>
                    <Link
                      to="/dashboard/admin/approvals"
                      className="btn btn--accent"
                    >
                      <ShieldCheck size={17} aria-hidden="true" />
                      Pending Approvals ({stats.pendingApprovals})
                    </Link>
                  </section>

                  <section className="admin-stats-grid" aria-label="Platform statistics">
                    <StatCard icon={Users} label="Total Registered Users" value={stats.totalUsers} tone="navy" />
                    <StatCard icon={UserCheck} label="Total Property Owners" value={stats.totalOwners} tone="emerald" />
                    <StatCard icon={Building2} label="Total Properties" value={stats.totalProperties} tone="navy" />
                    <StatCard icon={Clock} label="Pending Approvals" value={stats.pendingApprovals} tone="amber" />
                    <StatCard icon={CalendarCheck} label="Total Bookings" value={stats.totalBookings} tone="navy" />
                    <StatCard icon={CheckCircle2} label="Confirmed Bookings" value={stats.confirmedBookings} tone="emerald" />
                  </section>

                  <section className="admin-charts-grid">
                    <MonthlyTrendsChart data={overviewCharts.monthlyTrends} />
                    <PropertyTypePieChart data={overviewCharts.propertiesByType} />
                  </section>
                </div>
              )}

              {/* 2. MANAGE USERS */}
              {section === 'users' && (
                <div className="dash-stack">
                  <div className="dash-section-head">
                    <div>
                      <h2 className="dash-page-heading">Manage Users</h2>
                      <p className="dash-page-sub">
                        Search, filter, edit, activate/deactivate, or remove user
                        accounts ({usersPagination.total} total).
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() =>
                        exportToCsv(
                          'rentify-users.csv',
                          [
                            { label: 'Name', accessor: 'name' },
                            { label: 'Email', accessor: 'email' },
                            { label: 'Phone', accessor: 'phone' },
                            { label: 'Role', accessor: 'role' },
                            { label: 'Status', accessor: (u) => u.accountStatus || 'Active' },
                            { label: 'Registered', accessor: (u) => formatDate(u.createdAt) },
                          ],
                          usersList
                        )
                      }
                    >
                      <Download size={16} aria-hidden="true" />
                      Export CSV
                    </button>
                  </div>

                  <div className="owner-filters-bar">
                    <input
                      type="search"
                      placeholder="Search name, email, or phone..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setUserPage(1);
                      }}
                    />
                    <select
                      value={userStatusFilter}
                      onChange={(e) => {
                        setUserStatusFilter(e.target.value);
                        setUserPage(1);
                      }}
                      aria-label="Filter by account status"
                    >
                      <option value="">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                    <input
                      type="date"
                      value={userDateFrom}
                      onChange={(e) => {
                        setUserDateFrom(e.target.value);
                        setUserPage(1);
                      }}
                      aria-label="Registered after date"
                    />
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => {
                        setSearchQuery('');
                        setUserStatusFilter('');
                        setUserDateFrom('');
                        setUserPage(1);
                      }}
                    >
                      Clear Filters
                    </button>
                  </div>

                  <div className="booking-table-wrap">
                    <table className="booking-table">
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Email</th>
                          <th>Mobile</th>
                          <th>Registered</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersList.map((u) => {
                          const avatar = resolveMediaUrl(u.profileImage);
                          const isActive = (u.accountStatus || 'Active') === 'Active';
                          return (
                            <tr key={u._id}>
                              <td data-label="User">
                                <div className="admin-user-cell">
                                  <span className="admin-user-avatar">
                                    {avatar ? (
                                      <img src={avatar} alt={u.name} />
                                    ) : (
                                      u.name.slice(0, 2).toUpperCase()
                                    )}
                                  </span>
                                  <div>
                                    <strong>{u.name}</strong>
                                    <span>
                                      {u.role} &middot; #{u._id.slice(-6)}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td data-label="Email">{u.email}</td>
                              <td data-label="Mobile">{u.phone}</td>
                              <td data-label="Registered">{formatDate(u.createdAt)}</td>
                              <td data-label="Status">
                                <span
                                  className={`status-pill ${
                                    isActive
                                      ? 'status-pill--confirmed'
                                      : 'status-pill--rejected'
                                  }`}
                                >
                                  {u.accountStatus || 'Active'}
                                </span>
                              </td>
                              <td data-label="Actions">
                                <div className="admin-action-group">
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    title="View Details"
                                    onClick={() => setUserModal({ user: u, mode: 'view' })}
                                  >
                                    <Eye size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    title="Edit User"
                                    onClick={() => setUserModal({ user: u, mode: 'edit' })}
                                  >
                                    <Pencil size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    title={isActive ? 'Deactivate' : 'Activate'}
                                    onClick={() => handleToggleUserStatus(u)}
                                  >
                                    <Power size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn admin-icon-btn--danger"
                                    title="Delete User"
                                    onClick={() =>
                                      setConfirmState({
                                        type: 'delete-user',
                                        target: u,
                                        title: 'Delete User Account?',
                                        message: `Permanently delete ${u.name} (${u.email})?`,
                                        confirmLabel: 'Delete User',
                                      })
                                    }
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {usersPagination.totalPages > 1 && (
                    <div className="explore-pagination">
                      <button
                        type="button"
                        className="btn btn--outline"
                        disabled={userPage <= 1}
                        onClick={() => setUserPage((p) => p - 1)}
                      >
                        <ChevronLeft size={16} /> Prev
                      </button>
                      <span className="dash-page-sub">
                        Page {usersPagination.page} of {usersPagination.totalPages}
                      </span>
                      <button
                        type="button"
                        className="btn btn--outline"
                        disabled={userPage >= usersPagination.totalPages}
                        onClick={() => setUserPage((p) => p + 1)}
                      >
                        Next <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 3. MANAGE OWNERS */}
              {section === 'owners' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Manage Property Owners</h2>
                    <p className="dash-page-sub">
                      Verify property owners, review listing counts, and manage
                      account access.
                    </p>
                  </div>

                  <div className="booking-table-wrap">
                    <table className="booking-table">
                      <thead>
                        <tr>
                          <th>Owner Name</th>
                          <th>Email &amp; Phone</th>
                          <th>Properties</th>
                          <th>Registered</th>
                          <th>Verification</th>
                          <th>Account</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ownersList.map((owner) => {
                          const vStatus = owner.verificationStatus || (owner.isVerified ? 'Verified' : 'Pending');
                          const isActive = (owner.accountStatus || 'Active') === 'Active';
                          return (
                            <tr key={owner._id}>
                              <td data-label="Owner Name">
                                <strong>{owner.name}</strong>
                              </td>
                              <td data-label="Contact">
                                <div className="booking-table__prop">
                                  <span>{owner.email}</span>
                                  <span>{owner.phone}</span>
                                </div>
                              </td>
                              <td data-label="Properties">
                                <strong>{owner.totalProperties}</strong>
                              </td>
                              <td data-label="Registered">{formatDate(owner.createdAt)}</td>
                              <td data-label="Verification">
                                <span
                                  className={`status-pill status-pill--${
                                    vStatus === 'Verified'
                                      ? 'confirmed'
                                      : vStatus === 'Rejected'
                                        ? 'rejected'
                                        : 'pending'
                                  }`}
                                >
                                  {vStatus}
                                </span>
                              </td>
                              <td data-label="Account">
                                <span
                                  className={`status-pill ${
                                    isActive
                                      ? 'status-pill--confirmed'
                                      : 'status-pill--cancelled'
                                  }`}
                                >
                                  {owner.accountStatus || 'Active'}
                                </span>
                              </td>
                              <td data-label="Actions">
                                <div className="admin-action-group">
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    title="View Owner"
                                    onClick={() =>
                                      setUserModal({ user: owner, mode: 'view' })
                                    }
                                  >
                                    <Eye size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn admin-icon-btn--ok"
                                    title="Verify Owner"
                                    onClick={() => handleVerifyOwner(owner._id)}
                                  >
                                    <CheckCircle2 size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn admin-icon-btn--danger"
                                    title="Reject Verification"
                                    onClick={() => handleRejectOwner(owner._id)}
                                  >
                                    <XCircle size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    title={isActive ? 'Deactivate' : 'Activate'}
                                    onClick={() => handleToggleUserStatus(owner)}
                                  >
                                    <Power size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 4. MANAGE PROPERTIES & PROPERTY APPROVALS */}
              {(section === 'properties' || section === 'approvals') && (
                <div className="dash-stack">
                  <div className="dash-section-head">
                    <div>
                      <h2 className="dash-page-heading">
                        {section === 'approvals'
                          ? 'Property Approvals Queue'
                          : 'Manage Properties'}
                      </h2>
                      <p className="dash-page-sub">
                        {section === 'approvals'
                          ? 'Review pending listings before publishing them on Rentify.'
                          : 'Inspect, edit, approve, reject, or delete property listings.'}
                      </p>
                    </div>

                    {section === 'properties' && (
                      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <select
                          className="explore-toolbar__select"
                          value={propApprovalFilter}
                          onChange={(e) => setPropApprovalFilter(e.target.value)}
                          aria-label="Filter by approval status"
                        >
                          <option value="">All Approval Statuses</option>
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                        <button
                          type="button"
                          className="btn btn--outline"
                          onClick={() =>
                            exportToCsv(
                              'rentify-properties.csv',
                              [
                                { label: 'Title', accessor: 'title' },
                                { label: 'Owner', accessor: (p) => p.owner?.name || 'Catalog' },
                                { label: 'Location', accessor: 'location' },
                                { label: 'Rent (INR)', accessor: (p) => p.rent ?? p.price },
                                { label: 'Type', accessor: (p) => p.propertyType || p.type },
                                { label: 'Availability', accessor: (p) => p.availabilityStatus || 'Available' },
                                { label: 'Approval', accessor: (p) => p.approvalStatus || 'Pending' },
                              ],
                              propertiesList
                            )
                          }
                        >
                          <Download size={16} aria-hidden="true" />
                          Export CSV
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="booking-table-wrap">
                    <table className="booking-table">
                      <thead>
                        <tr>
                          <th>Property</th>
                          <th>Owner</th>
                          <th>Rent</th>
                          <th>Type</th>
                          <th>Availability</th>
                          <th>Approval</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {propertiesList.map((prop) => {
                          const appStatus = prop.approvalStatus || 'Pending';
                          return (
                            <tr key={prop._id}>
                              <td data-label="Property">
                                <div className="admin-prop-cell">
                                  <img
                                    src={resolvePropertyImage(prop)}
                                    alt={prop.title}
                                  />
                                  <div>
                                    <strong>{prop.title}</strong>
                                    <span>{prop.location}</span>
                                  </div>
                                </div>
                              </td>
                              <td data-label="Owner">
                                {prop.owner?.name || 'Rentify Catalog'}
                              </td>
                              <td data-label="Rent" className="booking-table__rent">
                                ₹{(prop.rent ?? prop.price ?? 0).toLocaleString('en-IN')}
                              </td>
                              <td data-label="Type">{prop.propertyType || prop.type}</td>
                              <td data-label="Availability">
                                {prop.availabilityStatus || 'Available'}
                              </td>
                              <td data-label="Approval">
                                <span
                                  className={`status-pill status-pill--${
                                    appStatus === 'Approved'
                                      ? 'confirmed'
                                      : appStatus === 'Rejected'
                                        ? 'rejected'
                                        : 'pending'
                                  }`}
                                >
                                  {appStatus}
                                </span>
                              </td>
                              <td data-label="Actions">
                                <div className="admin-action-group">
                                  <Link
                                    to={`/property/${prop.externalId || prop._id}`}
                                    className="admin-icon-btn"
                                    title="View Property"
                                  >
                                    <Eye size={15} />
                                  </Link>
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    title="Edit Property"
                                    onClick={() => setPropEditModal(prop)}
                                  >
                                    <Pencil size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn admin-icon-btn--ok"
                                    title="Approve Property"
                                    onClick={() => handleApproveProperty(prop._id)}
                                  >
                                    <CheckCircle2 size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn admin-icon-btn--danger"
                                    title="Reject Property"
                                    onClick={() => handleRejectProperty(prop._id)}
                                  >
                                    <XCircle size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn admin-icon-btn--danger"
                                    title="Delete Property"
                                    onClick={() =>
                                      setConfirmState({
                                        type: 'delete-property',
                                        target: prop,
                                        title: 'Delete Property?',
                                        message: `Permanently delete "${prop.title}"?`,
                                        confirmLabel: 'Delete',
                                      })
                                    }
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 5. MANAGE BOOKINGS */}
              {section === 'bookings' && (
                <div className="dash-stack">
                  <div className="dash-section-head">
                    <div>
                      <h2 className="dash-page-heading">Manage Bookings</h2>
                      <p className="dash-page-sub">
                        View and manage all platform rental bookings.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <select
                        className="explore-toolbar__select"
                        value={bookingStatusFilter}
                        onChange={(e) => setBookingStatusFilter(e.target.value)}
                        aria-label="Filter bookings by status"
                      >
                        <option value="">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        className="btn btn--outline"
                        onClick={() =>
                          exportToCsv(
                            'rentify-bookings.csv',
                            [
                              { label: 'Booking ID', accessor: 'bookingCode' },
                              { label: 'Property', accessor: (b) => b.property?.title || '' },
                              { label: 'Tenant', accessor: (b) => b.tenant?.name || '' },
                              { label: 'Move-in', accessor: (b) => formatDate(b.moveInDate) },
                              { label: 'Monthly Rent', accessor: 'monthlyRent' },
                              { label: 'Status', accessor: 'status' },
                              { label: 'Payment', accessor: (b) => b.paymentStatus || 'Pending' },
                            ],
                            bookingsList
                          )
                        }
                      >
                        <Download size={16} aria-hidden="true" />
                        Export CSV
                      </button>
                    </div>
                  </div>

                  <div className="booking-table-wrap">
                    <table className="booking-table">
                      <thead>
                        <tr>
                          <th>Booking ID</th>
                          <th>Property</th>
                          <th>Tenant</th>
                          <th>Move-in</th>
                          <th>Rent</th>
                          <th>Status</th>
                          <th>Override</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookingsList.map((b) => (
                          <tr key={b._id}>
                            <td data-label="Booking ID" className="booking-table__code">
                              {b.bookingCode}
                            </td>
                            <td data-label="Property">{b.property?.title || '—'}</td>
                            <td data-label="Tenant">{b.tenant?.name || '—'}</td>
                            <td data-label="Move-in">{formatDate(b.moveInDate)}</td>
                            <td data-label="Rent" className="booking-table__rent">
                              ₹{(b.monthlyRent || 0).toLocaleString('en-IN')}
                            </td>
                            <td data-label="Status">
                              <span
                                className={`status-pill status-pill--${(
                                  b.status || 'Pending'
                                ).toLowerCase()}`}
                              >
                                {b.status}
                              </span>
                            </td>
                            <td data-label="Override">
                              <select
                                className="explore-toolbar__select"
                                value={b.status}
                                onChange={(e) =>
                                  handleBookingStatusChange(b._id, e.target.value)
                                }
                                aria-label={`Update status for ${b.bookingCode}`}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 6. REPORTS & ANALYTICS */}
              {section === 'analytics' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Reports &amp; Analytics</h2>
                    <p className="dash-page-sub">
                      Live platform insights aggregated from MongoDB collections.
                    </p>
                  </div>

                  <div className="admin-charts-grid">
                    <MonthlyTrendsChart data={analyticsData.monthlyTrends} />
                    <PropertyTypePieChart data={analyticsData.propertiesByType} />
                    <SimpleBarChart
                      title="Bookings by Status"
                      subtitle="All-time breakdown"
                      data={analyticsData.bookingsByStatus}
                      barColor="#0d9488"
                    />
                    <SimpleBarChart
                      title="Users by Role"
                      subtitle="Tenants, Owners & Admins"
                      data={analyticsData.usersByRole}
                      barColor="#0f213d"
                    />
                  </div>
                </div>
              )}

              {/* 7. ADMIN SETTINGS */}
              {section === 'settings' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Admin Settings</h2>
                    <p className="dash-page-sub">
                      Update administrator profile details and security credentials.
                    </p>
                  </div>

                  <div className="tenant-profile-grid">
                    <form className="dash-card profile-panel" onSubmit={handleAdminProfileSave}>
                      <h2>Admin Profile</h2>
                      <div className="profile-panel__field">
                        <label htmlFor="adm-name">Full Name</label>
                        <input
                          id="adm-name"
                          value={adminName}
                          onChange={(e) => setAdminName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="profile-panel__field">
                        <label htmlFor="adm-email">Email</label>
                        <input id="adm-email" value={user?.email || ''} disabled />
                      </div>
                      <div className="profile-panel__field">
                        <label htmlFor="adm-phone">Phone</label>
                        <input
                          id="adm-phone"
                          value={adminPhone}
                          onChange={(e) => setAdminPhone(e.target.value)}
                          required
                        />
                      </div>
                      <button type="submit" className="btn btn--accent">
                        Save Admin Profile
                      </button>
                    </form>

                    <form className="dash-card profile-panel" onSubmit={handleAdminPwSave}>
                      <h2>Change Password</h2>
                      <div className="profile-panel__field">
                        <label htmlFor="adm-cur-pw">Current Password</label>
                        <input
                          id="adm-cur-pw"
                          type="password"
                          value={curPw}
                          onChange={(e) => setCurPw(e.target.value)}
                          required
                        />
                      </div>
                      <div className="profile-panel__field">
                        <label htmlFor="adm-new-pw">New Password</label>
                        <input
                          id="adm-new-pw"
                          type="password"
                          value={newPw}
                          onChange={(e) => setNewPw(e.target.value)}
                          required
                        />
                      </div>
                      <button type="submit" className="btn btn--primary">
                        Update Password
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      {userModal && (
        <UserEditModal
          user={userModal.user}
          mode={userModal.mode}
          onClose={() => setUserModal(null)}
          onSave={async (id, payload) => {
            await updateAdminUser(id, payload);
            showNotification('success', 'User updated.');
            await loadData();
          }}
        />
      )}

      {propEditModal && (
        <PropertyEditModal
          property={propEditModal}
          onClose={() => setPropEditModal(null)}
          onSave={async (id, payload) => {
            await updateAdminProperty(id, payload);
            showNotification('success', 'Property updated.');
            await loadData();
          }}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Delete'}
        loading={actionLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

export default AdminDashboardPage;
