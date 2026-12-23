import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  Heart,
  Loader2,
  AlertCircle,
  Compass,
  Bell,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DashboardSidebar from '../components/dashboard/DashboardSidebar';
import DashboardNavbar from '../components/dashboard/DashboardNavbar';
import StatCard from '../components/dashboard/StatCard';
import BookingCard from '../components/dashboard/BookingCard';
import BookingTable from '../components/dashboard/BookingTable';
import FavouritePropertyCard from '../components/dashboard/FavouritePropertyCard';
import ProfileForm from '../components/dashboard/ProfileForm';
import ConfirmModal from '../components/dashboard/ConfirmModal';
import MessagesPanel from '../components/MessagesPanel';
import MaintenancePanel from '../components/MaintenancePanel';
import {
  fetchTenantDashboard,
  fetchMyBookings,
  cancelTenantBooking,
  fetchTenantFavourites,
  removeFavouriteProperty,
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/tenantService';
import {
  loadRazorpayScript,
  createPaymentOrder,
  verifyRazorpayPayment,
  recordPaymentFailure,
} from '../services/paymentService';
import {
  downloadPaymentReceipt,
  downloadRentalAgreement,
} from '../utils/bookingDocuments';
import './TenantDashboardPage.css';

const SECTION_TITLES = {
  overview: 'Tenant Dashboard',
  bookings: 'My Bookings',
  saved: 'Saved Properties',
  messages: 'Messages',
  maintenance: 'Maintenance Requests',
  profile: 'My Profile',
  settings: 'Account Settings',
};

function TenantDashboardPage({ section = 'overview' }) {
  const { user, logout, refreshUser, showNotification } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    savedProperties: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState(null);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashData, bookingsData, favData, notifData] = await Promise.all([
        fetchTenantDashboard(),
        fetchMyBookings(),
        fetchTenantFavourites(),
        fetchNotifications(),
      ]);

      setStats(dashData.stats);
      setRecentBookings(dashData.recentBookings || []);
      setAllBookings(bookingsData.bookings || []);
      setFavourites(favData.favourites || []);
      setNotifications(notifData.notifications || []);
      setUnreadCount(notifData.unreadCount || 0);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData, location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleConfirmCancel = async () => {
    if (!bookingToCancel) return;
    setCancelling(true);
    try {
      await cancelTenantBooking(bookingToCancel._id);
      showNotification('success', 'Booking cancelled successfully.');
      setBookingToCancel(null);
      await loadDashboardData();
    } catch (err) {
      showNotification('error', err.message || 'Unable to cancel booking.');
    } finally {
      setCancelling(false);
    }
  };

  const handleRemoveFavourite = async (propertyId) => {
    try {
      const data = await removeFavouriteProperty(propertyId);
      setFavourites(data.favourites || []);
      setStats((prev) => ({
        ...prev,
        savedProperties: (data.favourites || []).length,
      }));
      showNotification('success', 'Property removed from saved list.');
    } catch (err) {
      showNotification('error', err.message || 'Unable to remove favourite.');
    }
  };

  const handleMarkRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === notificationId ? { ...n, isRead: true } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleProfileUpdated = async () => {
    await refreshUser();
  };

  const handlePayNow = async (booking) => {
    setPayingBookingId(booking._id);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error('Failed to load Razorpay Checkout SDK. Check your connection.');
      }

      const orderData = await createPaymentOrder(booking._id);

      const options = {
        key: orderData.keyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Rentify House Rental',
        description: `Booking ${orderData.bookingCode} — ${booking.property?.title || 'Rental'}`,
        order_id: orderData.order.id,
        prefill: {
          name: user?.name || booking.tenantName || '',
          email: user?.email || booking.tenantEmail || '',
          contact: user?.phone || booking.tenantPhone || '',
        },
        theme: {
          color: '#0d9488',
        },
        handler: async (response) => {
          try {
            const verified = await verifyRazorpayPayment({
              bookingId: booking._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setPaymentReceipt(verified.booking);
            showNotification('success', 'Payment verified! Your booking is confirmed.');
            await loadDashboardData();
          } catch (verifyErr) {
            showNotification('error', verifyErr.message || 'Payment verification failed.');
            await loadDashboardData();
          } finally {
            setPayingBookingId(null);
          }
        },
        modal: {
          ondismiss: () => {
            setPayingBookingId(null);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (response) => {
        const reason =
          response?.error?.description || 'Payment failed in Razorpay Checkout';
        await recordPaymentFailure({ bookingId: booking._id, reason }).catch(() => {});
        showNotification('error', `Payment failed: ${reason}`);
        setPayingBookingId(null);
        await loadDashboardData();
      });
      rzp.open();
    } catch (err) {
      showNotification('error', err.message || 'Unable to initiate payment.');
      setPayingBookingId(null);
    }
  };

  const pageTitle = SECTION_TITLES[section] || 'Tenant Dashboard';

  return (
    <div className="tenant-dash-shell">
      <DashboardSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="tenant-dash-main">
        <DashboardNavbar
          title={pageTitle}
          user={user}
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onOpenSidebar={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <main className="tenant-dash-content">
          {error && (
            <div className="dash-error-banner" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
              <button
                type="button"
                className="btn btn--outline"
                onClick={loadDashboardData}
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="dash-loading" role="status">
              <Loader2 size={28} className="auth-spinner" aria-hidden="true" />
              <span>Loading your dashboard...</span>
            </div>
          ) : (
            <>
              {/* OVERVIEW SECTION */}
              {section === 'overview' && (
                <div className="dash-stack">
                  <section className="dash-welcome">
                    <div>
                      <h2>Welcome back, {user?.name}!</h2>
                      <p>
                        Here is a live summary of your rental bookings, saved
                        homes, and recent activity.
                      </p>
                    </div>
                    <Link to="/explore" className="btn btn--accent">
                      <Compass size={17} aria-hidden="true" />
                      Explore Properties
                    </Link>
                  </section>

                  <section className="dash-stats-grid" aria-label="Dashboard statistics">
                    <StatCard
                      icon={CalendarCheck}
                      label="Total Bookings"
                      value={stats.totalBookings}
                      tone="navy"
                    />
                    <StatCard
                      icon={Clock}
                      label="Pending Bookings"
                      value={stats.pendingBookings}
                      tone="amber"
                    />
                    <StatCard
                      icon={CheckCircle2}
                      label="Confirmed Bookings"
                      value={stats.confirmedBookings}
                      tone="emerald"
                    />
                    <StatCard
                      icon={Heart}
                      label="Saved Properties"
                      value={stats.savedProperties}
                      tone="rose"
                    />
                  </section>

                  {/* Recent Bookings */}
                  <section className="dash-card">
                    <div className="dash-section-head">
                      <h3>Recent Bookings</h3>
                      <Link
                        to="/dashboard/tenant/bookings"
                        className="dash-section-link"
                      >
                        View All Bookings
                      </Link>
                    </div>

                    {recentBookings.length > 0 ? (
                      <div className="dash-bookings-list">
                        {recentBookings.map((booking) => (
                          <BookingCard key={booking._id} booking={booking} />
                        ))}
                      </div>
                    ) : (
                      <div className="dash-empty">
                        <CalendarCheck size={34} aria-hidden="true" />
                        <h4>No bookings yet</h4>
                        <p>
                          Explore verified rental homes and schedule your first
                          move-in request.
                        </p>
                        <Link to="/explore" className="btn btn--accent">
                          Browse Properties
                        </Link>
                      </div>
                    )}
                  </section>

                  {/* Saved Properties Preview */}
                  <section className="dash-card">
                    <div className="dash-section-head">
                      <h3>Saved Properties</h3>
                      <Link
                        to="/dashboard/tenant/saved"
                        className="dash-section-link"
                      >
                        View All Saved ({favourites.length})
                      </Link>
                    </div>

                    {favourites.length > 0 ? (
                      <div className="dash-saved-grid">
                        {favourites.slice(0, 3).map((property) => (
                          <FavouritePropertyCard
                            key={property._id}
                            property={property}
                            onRemoveFavourite={handleRemoveFavourite}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="dash-empty">
                        <Heart size={34} aria-hidden="true" />
                        <h4>No saved properties yet</h4>
                        <p>
                          Tap the heart icon on any property to keep track of
                          homes you love.
                        </p>
                        <Link to="/explore" className="btn btn--outline">
                          Discover Homes
                        </Link>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* MY BOOKINGS SECTION */}
              {section === 'bookings' && (
                <div className="dash-stack">
                  <div className="dash-section-head">
                    <div>
                      <h2 className="dash-page-heading">My Bookings</h2>
                      <p className="dash-page-sub">
                        Track status updates and manage active rental requests.
                      </p>
                    </div>
                    <Link to="/explore" className="btn btn--accent">
                      Book New Property
                    </Link>
                  </div>

                  {allBookings.length > 0 ? (
                    <BookingTable
                      bookings={allBookings}
                      onRequestCancel={setBookingToCancel}
                      onPayNow={handlePayNow}
                      onDownloadReceipt={(b) => downloadPaymentReceipt(b, user)}
                      onDownloadAgreement={(b) => downloadRentalAgreement(b, user)}
                      payingBookingId={payingBookingId}
                    />
                  ) : (
                    <div className="dash-card dash-empty">
                      <CalendarCheck size={38} aria-hidden="true" />
                      <h4>You haven&apos;t made any bookings yet</h4>
                      <p>
                        When you book or request a move-in for a property, it
                        will appear here with real-time status tracking.
                      </p>
                      <Link to="/explore" className="btn btn--accent">
                        Explore Properties
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* SAVED PROPERTIES SECTION */}
              {section === 'saved' && (
                <div className="dash-stack">
                  <div className="dash-section-head">
                    <div>
                      <h2 className="dash-page-heading">Saved Properties</h2>
                      <p className="dash-page-sub">
                        Your shortlisted homes persisted to your Rentify account.
                      </p>
                    </div>
                    <Link to="/explore" className="btn btn--accent">
                      Explore More
                    </Link>
                  </div>

                  {favourites.length > 0 ? (
                    <div className="dash-saved-grid">
                      {favourites.map((property) => (
                        <FavouritePropertyCard
                          key={property._id}
                          property={property}
                          onRemoveFavourite={handleRemoveFavourite}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="dash-card dash-empty">
                      <Heart size={38} aria-hidden="true" />
                      <h4>No saved properties</h4>
                      <p>
                        Save properties while browsing so you can compare rent,
                        amenities, and locations side-by-side.
                      </p>
                      <Link to="/explore" className="btn btn--accent">
                        Explore Properties
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* MESSAGES SECTION */}
              {section === 'messages' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Messages</h2>
                    <p className="dash-page-sub">
                      Chat directly with property owners about tours, rent, and move-in details.
                    </p>
                  </div>
                  <MessagesPanel />
                </div>
              )}

              {/* MAINTENANCE SECTION */}
              {section === 'maintenance' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Maintenance &amp; Support</h2>
                    <p className="dash-page-sub">
                      Report repair issues and track resolution updates from your landlord.
                    </p>
                  </div>
                  <MaintenancePanel mode="tenant" tenantBookings={allBookings} />
                </div>
              )}

              {/* PROFILE SECTION */}
              {section === 'profile' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Profile Management</h2>
                    <p className="dash-page-sub">
                      Update your personal details, upload a profile photo, or
                      change your password.
                    </p>
                  </div>
                  <ProfileForm
                    user={user}
                    onProfileUpdated={handleProfileUpdated}
                  />
                </div>
              )}

              {/* SETTINGS SECTION */}
              {section === 'settings' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Account Settings</h2>
                    <p className="dash-page-sub">
                      Manage your notification preferences and account security.
                    </p>
                  </div>

                  <div className="dash-card settings-card">
                    <div className="settings-row">
                      <div className="settings-row__info">
                        <Bell size={20} aria-hidden="true" />
                        <div>
                          <strong>Booking Email Alerts</strong>
                          <p>Receive updates when bookings are confirmed or updated.</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={emailAlerts}
                        onChange={(e) => setEmailAlerts(e.target.checked)}
                        aria-label="Toggle booking email alerts"
                      />
                    </div>

                    <div className="settings-row">
                      <div className="settings-row__info">
                        <ShieldCheck size={20} aria-hidden="true" />
                        <div>
                          <strong>SMS Tour Reminders</strong>
                          <p>Get reminders on your mobile before scheduled visits.</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={smsAlerts}
                        onChange={(e) => setSmsAlerts(e.target.checked)}
                        aria-label="Toggle SMS tour reminders"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <ConfirmModal
        isOpen={Boolean(bookingToCancel)}
        title="Cancel this booking?"
        message={`Are you sure you want to cancel booking ${
          bookingToCancel?.bookingCode || ''
        } for ${bookingToCancel?.property?.title || 'this property'}?`}
        confirmLabel="Yes, Cancel Booking"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setBookingToCancel(null)}
      />

      {paymentReceipt && (
        <div
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setPaymentReceipt(null)}
        >
          <div
            className="confirm-card owner-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="confirm-card__close"
              onClick={() => setPaymentReceipt(null)}
              aria-label="Close payment confirmation"
            >
              <X size={18} />
            </button>
            <div className="booking-modal__success-icon" style={{ marginBottom: '0.75rem' }}>
              <CheckCircle2 size={32} aria-hidden="true" />
            </div>
            <h2>Payment Confirmed!</h2>
            <p style={{ marginBottom: '1rem' }}>
              Your rental payment has been verified and recorded.
            </p>
            <div className="owner-detail-rows">
              <div>
                <span>Booking ID</span>
                <strong>{paymentReceipt.bookingCode}</strong>
              </div>
              <div>
                <span>Property</span>
                <strong>{paymentReceipt.property?.title}</strong>
              </div>
              <div>
                <span>Amount Paid</span>
                <strong>
                  ₹{(paymentReceipt.payableNow || paymentReceipt.monthlyRent || 0).toLocaleString('en-IN')}
                </strong>
              </div>
              <div>
                <span>Transaction ID</span>
                <strong>{paymentReceipt.razorpayPaymentId}</strong>
              </div>
              <div>
                <span>Payment Status</span>
                <strong>{paymentReceipt.paymentStatus}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1.25rem' }}>
              <button
                type="button"
                className="btn btn--outline"
                style={{ flex: 1 }}
                onClick={() => downloadPaymentReceipt(paymentReceipt, user)}
              >
                Download Receipt
              </button>
              <button
                type="button"
                className="btn btn--accent"
                style={{ flex: 1 }}
                onClick={() => setPaymentReceipt(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TenantDashboardPage;
