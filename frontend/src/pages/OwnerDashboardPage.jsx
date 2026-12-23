import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  Home,
  PlusCircle,
  Loader2,
  AlertCircle,
  KeyRound,
  X,
  FileText,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import OwnerSidebar from '../components/owner/OwnerSidebar';
import OwnerNavbar from '../components/owner/OwnerNavbar';
import StatCard from '../components/dashboard/StatCard';
import PropertyForm from '../components/owner/PropertyForm';
import OwnerPropertyCard from '../components/owner/OwnerPropertyCard';
import BookingRequestCard from '../components/owner/BookingRequestCard';
import OwnerProfileForm from '../components/owner/OwnerProfileForm';
import ConfirmModal from '../components/dashboard/ConfirmModal';
import MessagesPanel from '../components/MessagesPanel';
import MaintenancePanel from '../components/MaintenancePanel';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/tenantService';
import {
  fetchOwnerDashboard,
  fetchOwnerProperties,
  fetchPropertyByIdApi,
  createPropertyListing,
  updatePropertyListing,
  deletePropertyListing,
  updatePropertyAvailability,
  fetchOwnerBookingRequests,
  acceptOwnerBooking,
  rejectOwnerBooking,
  fetchOwnerRentals,
} from '../services/ownerService';
import { downloadRentalAgreement } from '../utils/bookingDocuments';
import { exportToCsv } from '../utils/csvExport';
import './TenantDashboardPage.css';
import './OwnerDashboardPage.css';

const OWNER_TITLES = {
  overview: 'Owner Dashboard',
  properties: 'My Properties',
  'add-property': 'Add New Property',
  'edit-property': 'Edit Property',
  bookings: 'Booking Requests',
  rentals: 'Rental Management',
  messages: 'Messages',
  maintenance: 'Maintenance Requests',
  profile: 'Profile Settings',
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

function OwnerDashboardPage({ section = 'overview' }) {
  const { user, logout, refreshUser, showNotification } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { id: editPropertyId } = useParams();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState({
    totalProperties: 0,
    activeListings: 0,
    totalBookingRequests: 0,
    confirmedBookings: 0,
    totalMonthlyRentalValue: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [properties, setProperties] = useState([]);
  const [editingProperty, setEditingProperty] = useState(null);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [activeRentals, setActiveRentals] = useState([]);
  const [rentalHistory, setRentalHistory] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // My Properties filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  // Confirmation & Details modals
  const [confirmState, setConfirmState] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [detailBooking, setDetailBooking] = useState(null);

  const loadSectionData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const notifPromise = fetchNotifications();

      if (section === 'overview') {
        const [dash, notif] = await Promise.all([
          fetchOwnerDashboard(),
          notifPromise,
        ]);
        setStats(dash.stats);
        setRecentBookings(dash.recentBookings || []);
        setProperties(dash.recentProperties || []);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'properties') {
        const [propsRes, notif] = await Promise.all([
          fetchOwnerProperties({
            search: searchQuery,
            propertyType: typeFilter,
            availabilityStatus: statusFilter,
            sort: sortOrder,
          }),
          notifPromise,
        ]);
        setProperties(propsRes.properties || []);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'edit-property' && editPropertyId) {
        const [propRes, notif] = await Promise.all([
          fetchPropertyByIdApi(editPropertyId),
          notifPromise,
        ]);
        setEditingProperty(propRes.property);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'bookings') {
        const [reqRes, notif] = await Promise.all([
          fetchOwnerBookingRequests(),
          notifPromise,
        ]);
        setBookingRequests(reqRes.bookings || []);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else if (section === 'rentals') {
        const [rentRes, notif] = await Promise.all([
          fetchOwnerRentals(),
          notifPromise,
        ]);
        setActiveRentals(rentRes.activeRentals || []);
        setRentalHistory(rentRes.rentalHistory || []);
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      } else {
        const notif = await notifPromise;
        setNotifications(notif.notifications || []);
        setUnreadCount(notif.unreadCount || 0);
      }
    } catch (err) {
      setError(err.message || 'Failed to load owner dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [section, editPropertyId, searchQuery, typeFilter, statusFilter, sortOrder]);

  useEffect(() => {
    loadSectionData();
  }, [loadSectionData, location.pathname]);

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

  const handleCreateProperty = async (formData, onUploadProgress) => {
    await createPropertyListing(formData, onUploadProgress);
    showNotification('success', 'New property published successfully!');
    navigate('/dashboard/owner/properties');
  };

  const handleUpdateProperty = async (formData, onUploadProgress) => {
    await updatePropertyListing(editPropertyId, formData, onUploadProgress);
    showNotification('success', 'Property updated successfully!');
    navigate('/dashboard/owner/properties');
  };

  const handleToggleStatus = async (propertyId, nextStatus) => {
    try {
      await updatePropertyAvailability(propertyId, nextStatus);
      showNotification('success', `Property marked as ${nextStatus}.`);
      await loadSectionData();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmState) return;
    setActionLoading(true);
    try {
      if (confirmState.type === 'delete-property') {
        await deletePropertyListing(confirmState.target._id);
        showNotification('success', 'Property deleted.');
      } else if (confirmState.type === 'accept-booking') {
        await acceptOwnerBooking(confirmState.target._id);
        showNotification('success', 'Booking confirmed and tenant notified!');
      } else if (confirmState.type === 'reject-booking') {
        await rejectOwnerBooking(confirmState.target._id);
        showNotification('success', 'Booking rejected and tenant notified.');
      }
      setConfirmState(null);
      await loadSectionData();
    } catch (err) {
      showNotification('error', err.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="tenant-dash-shell">
      <OwnerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="tenant-dash-main">
        <OwnerNavbar
          title={OWNER_TITLES[section] || 'Owner Dashboard'}
          user={user}
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onOpenSidebar={() => setSidebarOpen(true)}
          onLogout={handleLogout}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="tenant-dash-content">
          {error && (
            <div className="dash-error-banner" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
              <button
                type="button"
                className="btn btn--outline"
                onClick={loadSectionData}
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="dash-loading" role="status">
              <Loader2 size={28} className="auth-spinner" aria-hidden="true" />
              <span>Loading owner workspace...</span>
            </div>
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {section === 'overview' && (
                <div className="dash-stack">
                  <section className="dash-welcome">
                    <div>
                      <h2>Welcome back, {user?.name}!</h2>
                      <p>
                        Manage your properties, review booking requests, and
                        track monthly rental revenue in one place.
                      </p>
                    </div>
                    <Link
                      to="/dashboard/owner/add-property"
                      className="btn btn--accent"
                    >
                      <PlusCircle size={17} aria-hidden="true" />
                      Add New Property
                    </Link>
                  </section>

                  <section
                    className="owner-stats-grid"
                    aria-label="Owner statistics"
                  >
                    <StatCard
                      icon={Building2}
                      label="Total Properties"
                      value={stats.totalProperties}
                      tone="navy"
                    />
                    <StatCard
                      icon={Home}
                      label="Active Listings"
                      value={stats.activeListings}
                      tone="emerald"
                    />
                    <StatCard
                      icon={ClipboardList}
                      label="Booking Requests"
                      value={stats.totalBookingRequests}
                      tone="amber"
                    />
                    <StatCard
                      icon={CheckCircle2}
                      label="Confirmed Bookings"
                      value={stats.confirmedBookings}
                      tone="emerald"
                    />
                    <StatCard
                      icon={IndianRupee}
                      label="Monthly Rental Value"
                      value={`₹${(
                        stats.totalMonthlyRentalValue || 0
                      ).toLocaleString('en-IN')}`}
                      tone="navy"
                    />
                  </section>

                  {/* Recent Booking Requests */}
                  <section className="dash-card">
                    <div className="dash-section-head">
                      <h3>Recent Booking Requests</h3>
                      <Link
                        to="/dashboard/owner/bookings"
                        className="dash-section-link"
                      >
                        Manage All Requests
                      </Link>
                    </div>

                    {recentBookings.length > 0 ? (
                      <div className="dash-bookings-list">
                        {recentBookings.map((booking) => (
                          <BookingRequestCard
                            key={booking._id}
                            booking={booking}
                            onAccept={(b) =>
                              setConfirmState({
                                type: 'accept-booking',
                                target: b,
                                title: 'Accept Booking Request?',
                                message: `Confirm booking ${b.bookingCode} for ${b.property?.title}? This marks the property as Rented.`,
                                confirmLabel: 'Yes, Accept',
                                variant: 'accent',
                              })
                            }
                            onReject={(b) =>
                              setConfirmState({
                                type: 'reject-booking',
                                target: b,
                                title: 'Reject Booking Request?',
                                message: `Decline booking ${b.bookingCode} from ${b.tenant?.name}?`,
                                confirmLabel: 'Yes, Reject',
                                variant: 'danger',
                              })
                            }
                            onViewDetails={setDetailBooking}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="dash-empty">
                        <ClipboardList size={34} aria-hidden="true" />
                        <h4>No booking requests yet</h4>
                        <p>
                          Publish a property listing to start receiving booking
                          requests from verified tenants.
                        </p>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* 2. MY PROPERTIES */}
              {section === 'properties' && (
                <div className="dash-stack">
                  <div className="dash-section-head">
                    <div>
                      <h2 className="dash-page-heading">My Properties</h2>
                      <p className="dash-page-sub">
                        Manage availability, edit details, or publish new homes.
                      </p>
                    </div>
                    <Link
                      to="/dashboard/owner/add-property"
                      className="btn btn--accent"
                    >
                      <PlusCircle size={17} aria-hidden="true" />
                      Add New Property
                    </Link>
                  </div>

                  <div className="owner-filters-bar">
                    <input
                      type="search"
                      placeholder="Filter by title or city..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <select
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                      aria-label="Filter by property type"
                    >
                      <option value="">All Property Types</option>
                      <option value="Apartment">Apartment</option>
                      <option value="Independent House">Independent House</option>
                      <option value="Villa">Villa</option>
                      <option value="Studio Apartment">Studio Apartment</option>
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      aria-label="Filter by availability"
                    >
                      <option value="">All Statuses</option>
                      <option value="Available">Available</option>
                      <option value="Rented">Rented</option>
                    </select>
                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      aria-label="Sort properties"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="rent-asc">Rent: Low to High</option>
                      <option value="rent-desc">Rent: High to Low</option>
                    </select>
                  </div>

                  {properties.length > 0 ? (
                    <div className="dash-saved-grid">
                      {properties.map((prop) => (
                        <OwnerPropertyCard
                          key={prop._id}
                          property={prop}
                          onToggleStatus={handleToggleStatus}
                          onRequestDelete={(p) =>
                            setConfirmState({
                              type: 'delete-property',
                              target: p,
                              title: 'Delete Property Listing?',
                              message: `Are you sure you want to permanently delete "${p.title}"?`,
                              confirmLabel: 'Delete Property',
                              variant: 'danger',
                            })
                          }
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="dash-card dash-empty">
                      <Home size={38} aria-hidden="true" />
                      <h4>No properties found</h4>
                      <p>
                        Start by adding your first rental property to reach
                        tenants on Rentify.
                      </p>
                      <Link
                        to="/dashboard/owner/add-property"
                        className="btn btn--accent"
                      >
                        Add New Property
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* 3. ADD NEW PROPERTY */}
              {section === 'add-property' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Add New Property</h2>
                    <p className="dash-page-sub">
                      Fill in complete details and upload up to 10 high-quality
                      photos.
                    </p>
                  </div>
                  <PropertyForm onSubmit={handleCreateProperty} />
                </div>
              )}

              {/* 4. EDIT PROPERTY */}
              {section === 'edit-property' && editingProperty && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">
                      Edit: {editingProperty.title}
                    </h2>
                    <p className="dash-page-sub">
                      Update property details, pricing, images, or availability.
                    </p>
                  </div>
                  <PropertyForm
                    initialData={editingProperty}
                    onSubmit={handleUpdateProperty}
                    submitLabel="Save Property Changes"
                  />
                </div>
              )}

              {/* 5. BOOKING REQUESTS */}
              {section === 'bookings' && (
                <div className="dash-stack">
                  <div className="dash-section-head">
                    <div>
                      <h2 className="dash-page-heading">Booking Requests</h2>
                      <p className="dash-page-sub">
                        Review incoming tenant applications and accept or decline
                        requests.
                      </p>
                    </div>
                    {bookingRequests.length > 0 && (
                      <button
                        type="button"
                        className="btn btn--outline"
                        onClick={() =>
                          exportToCsv(
                            'owner-booking-requests.csv',
                            [
                              { label: 'Booking ID', accessor: 'bookingCode' },
                              { label: 'Property', accessor: (b) => b.property?.title || '' },
                              { label: 'Tenant', accessor: (b) => b.tenant?.name || '' },
                              { label: 'Move-in', accessor: (b) => formatDate(b.moveInDate) },
                              { label: 'Rent', accessor: 'monthlyRent' },
                              { label: 'Status', accessor: 'status' },
                            ],
                            bookingRequests
                          )
                        }
                      >
                        <Download size={16} aria-hidden="true" />
                        Export CSV
                      </button>
                    )}
                  </div>

                  {bookingRequests.length > 0 ? (
                    <div className="dash-bookings-list">
                      {bookingRequests.map((booking) => (
                        <BookingRequestCard
                          key={booking._id}
                          booking={booking}
                          onAccept={(b) =>
                            setConfirmState({
                              type: 'accept-booking',
                              target: b,
                              title: 'Accept Booking Request?',
                              message: `Confirm booking ${b.bookingCode} for ${b.property?.title}? This marks the property as Rented.`,
                              confirmLabel: 'Yes, Accept',
                              variant: 'accent',
                            })
                          }
                          onReject={(b) =>
                            setConfirmState({
                              type: 'reject-booking',
                              target: b,
                              title: 'Reject Booking Request?',
                              message: `Decline booking ${b.bookingCode} from ${b.tenant?.name}?`,
                              confirmLabel: 'Yes, Reject',
                              variant: 'danger',
                            })
                          }
                          onViewDetails={setDetailBooking}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="dash-card dash-empty">
                      <ClipboardList size={38} aria-hidden="true" />
                      <h4>No booking requests yet</h4>
                      <p>
                        When tenants request to book your properties, they will
                        appear here for approval.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* 6. RENTAL MANAGEMENT */}
              {section === 'rentals' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Rental Management</h2>
                    <p className="dash-page-sub">
                      Track currently rented homes, active tenants, and past
                      rental history.
                    </p>
                  </div>

                  <section className="dash-card">
                    <div className="dash-section-head">
                      <h3>Currently Rented Properties ({activeRentals.length})</h3>
                    </div>

                    {activeRentals.length > 0 ? (
                      <div className="booking-table-wrap">
                        <table className="booking-table">
                          <thead>
                            <tr>
                              <th>Property</th>
                              <th>Tenant</th>
                              <th>Move-in Date</th>
                              <th>Monthly Rent</th>
                              <th>Status</th>
                              <th>Document</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeRentals.map((rental) => (
                              <tr key={rental._id}>
                                <td data-label="Property">
                                  <div className="booking-table__prop">
                                    <strong>{rental.property?.title}</strong>
                                    <span>{rental.property?.location}</span>
                                  </div>
                                </td>
                                <td data-label="Tenant">
                                  <div className="booking-table__prop">
                                    <strong>{rental.tenant?.name}</strong>
                                    <span>{rental.tenant?.phone}</span>
                                  </div>
                                </td>
                                <td data-label="Move-in Date">
                                  {formatDate(rental.moveInDate)}
                                </td>
                                <td data-label="Monthly Rent" className="booking-table__rent">
                                  ₹{(rental.monthlyRent || 0).toLocaleString('en-IN')}
                                </td>
                                <td data-label="Status">
                                  <span className="status-pill status-pill--confirmed">
                                    Active Rental
                                  </span>
                                </td>
                                <td data-label="Document">
                                  <button
                                    type="button"
                                    className="btn btn--outline booking-table__btn"
                                    onClick={() =>
                                      downloadRentalAgreement(
                                        { ...rental, owner: user },
                                        rental.tenant
                                      )
                                    }
                                  >
                                    <FileText size={14} aria-hidden="true" />
                                    Agreement
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="dash-empty">
                        <KeyRound size={34} aria-hidden="true" />
                        <h4>No active rentals yet</h4>
                        <p>
                          Confirmed bookings will appear here with tenant
                          details and monthly rent tracking.
                        </p>
                      </div>
                    )}
                  </section>

                  <section className="dash-card">
                    <div className="dash-section-head">
                      <h3>Rental History ({rentalHistory.length})</h3>
                    </div>
                    {rentalHistory.length > 0 ? (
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
                            </tr>
                          </thead>
                          <tbody>
                            {rentalHistory.map((item) => (
                              <tr key={item._id}>
                                <td data-label="Booking ID" className="booking-table__code">
                                  {item.bookingCode}
                                </td>
                                <td data-label="Property">{item.property?.title}</td>
                                <td data-label="Tenant">{item.tenant?.name}</td>
                                <td data-label="Move-in">
                                  {formatDate(item.moveInDate)}
                                </td>
                                <td data-label="Rent" className="booking-table__rent">
                                  ₹{(item.monthlyRent || 0).toLocaleString('en-IN')}
                                </td>
                                <td data-label="Status">
                                  <span
                                    className={`status-pill status-pill--${item.status.toLowerCase()}`}
                                  >
                                    {item.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="dash-page-sub">No rental history recorded yet.</p>
                    )}
                  </section>
                </div>
              )}

              {/* MESSAGES SECTION */}
              {section === 'messages' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Tenant Messages</h2>
                    <p className="dash-page-sub">
                      Respond to tenant inquiries about your listed properties.
                    </p>
                  </div>
                  <MessagesPanel />
                </div>
              )}

              {/* MAINTENANCE SECTION */}
              {section === 'maintenance' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Maintenance Requests</h2>
                    <p className="dash-page-sub">
                      Track and resolve repair requests submitted by your tenants.
                    </p>
                  </div>
                  <MaintenancePanel mode="owner" />
                </div>
              )}

              {/* 7. OWNER PROFILE */}
              {section === 'profile' && (
                <div className="dash-stack">
                  <div>
                    <h2 className="dash-page-heading">Profile Settings</h2>
                    <p className="dash-page-sub">
                      Manage your owner contact details, profile photo, and
                      password.
                    </p>
                  </div>
                  <OwnerProfileForm
                    user={user}
                    onProfileUpdated={() => refreshUser()}
                  />
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        cancelLabel="Cancel"
        variant={confirmState?.variant || 'danger'}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {/* Booking Details Modal */}
      {detailBooking && (
        <div
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailBooking(null)}
        >
          <div
            className="confirm-card owner-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="confirm-card__close"
              onClick={() => setDetailBooking(null)}
              aria-label="Close booking details"
            >
              <X size={18} />
            </button>
            <h2>Booking {detailBooking.bookingCode}</h2>
            <div className="owner-detail-rows">
              <div>
                <span>Property</span>
                <strong>{detailBooking.property?.title}</strong>
              </div>
              <div>
                <span>Tenant</span>
                <strong>{detailBooking.tenant?.name}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{detailBooking.tenant?.email}</strong>
              </div>
              <div>
                <span>Phone</span>
                <strong>{detailBooking.tenant?.phone}</strong>
              </div>
              <div>
                <span>Move-in Date</span>
                <strong>{formatDate(detailBooking.moveInDate)}</strong>
              </div>
              <div>
                <span>Duration</span>
                <strong>{detailBooking.rentalDuration || 12} months</strong>
              </div>
              <div>
                <span>Monthly Rent</span>
                <strong>
                  ₹{(detailBooking.monthlyRent || 0).toLocaleString('en-IN')}
                </strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{detailBooking.status}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerDashboardPage;
