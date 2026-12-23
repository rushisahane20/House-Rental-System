import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PlaceholderPage from './pages/PlaceholderPage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const PropertyDetailsPage = lazy(() => import('./pages/PropertyDetailsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const TenantDashboardPage = lazy(() => import('./pages/TenantDashboardPage'));
const OwnerDashboardPage = lazy(() => import('./pages/OwnerDashboardPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));

function PageFallback() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <Loader2 size={28} className="route-loader__spinner" aria-hidden="true" />
      <span>Loading...</span>
    </div>
  );
}

function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={`/dashboard/${user?.role || 'tenant'}`} replace />;
}

function BookingsRedirect() {
  const { user } = useAuth();
  return (
    <Navigate to={`/dashboard/${user?.role || 'tenant'}/bookings`} replace />
  );
}

function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/property/:id" element={<PropertyDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<RegisterPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Authenticated Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <BookingsRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            }
          />

          <Route
            path="/about"
            element={
              <PlaceholderPage
                badge="About Rentify"
                title="Built for Effortless Home Rentals"
                description="Rentify bridges trusted landlords and modern renters through verified listings, transparent pricing, and seamless digital booking."
              />
            }
          />
          <Route
            path="/contact"
            element={
              <PlaceholderPage
                badge="Get in Touch"
                title="Contact Our Support Team"
                description="Have a question about listing a property or scheduling a tour? Reach us anytime at rushisahane222@gmail.com or +91 9359698017."
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Dedicated Tenant Dashboard Shell */}
        <Route
          path="/dashboard/tenant"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboardPage section="overview" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/tenant/bookings"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboardPage section="bookings" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/tenant/saved"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboardPage section="saved" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/tenant/messages"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboardPage section="messages" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/tenant/maintenance"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboardPage section="maintenance" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/tenant/profile"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboardPage section="profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/tenant/settings"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboardPage section="settings" />
            </ProtectedRoute>
          }
        />

        {/* Dedicated Property Owner Dashboard Shell */}
        <Route
          path="/dashboard/owner"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="overview" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/owner/properties"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="properties" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/owner/add-property"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="add-property" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/owner/edit-property/:id"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="edit-property" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/owner/bookings"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="bookings" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/owner/rentals"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="rentals" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/owner/messages"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="messages" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/owner/maintenance"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="maintenance" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/owner/profile"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboardPage section="profile" />
            </ProtectedRoute>
          }
        />

        {/* Dedicated Admin Dashboard Shell */}
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage section="overview" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage section="users" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/owners"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage section="owners" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/properties"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage section="properties" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/bookings"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage section="bookings" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/approvals"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage section="approvals" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/analytics"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage section="analytics" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/settings"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage section="settings" />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}

export default App;
