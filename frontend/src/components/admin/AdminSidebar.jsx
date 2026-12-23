import { Link, NavLink } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  Users,
  UserCheck,
  Home,
  CalendarCheck,
  ShieldCheck,
  BarChart3,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import '../dashboard/DashboardSidebar.css';

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard Overview', to: '/dashboard/admin', icon: LayoutDashboard, end: true },
  { label: 'Manage Users', to: '/dashboard/admin/users', icon: Users },
  { label: 'Manage Owners', to: '/dashboard/admin/owners', icon: UserCheck },
  { label: 'Manage Properties', to: '/dashboard/admin/properties', icon: Home },
  { label: 'Manage Bookings', to: '/dashboard/admin/bookings', icon: CalendarCheck },
  { label: 'Property Approvals', to: '/dashboard/admin/approvals', icon: ShieldCheck },
  { label: 'Reports & Analytics', to: '/dashboard/admin/analytics', icon: BarChart3 },
  { label: 'Settings', to: '/dashboard/admin/settings', icon: Settings },
];

function AdminSidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      {isOpen && (
        <div
          className="dash-sidebar__backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`dash-sidebar ${isOpen ? 'dash-sidebar--open' : ''}`}
        aria-label="Admin Dashboard Sidebar"
      >
        <div className="dash-sidebar__brand-row">
          <Link to="/" className="dash-sidebar__brand" onClick={onClose}>
            <span className="dash-sidebar__logo-mark">
              <Building2 size={20} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="dash-sidebar__logo-text">
              Rent<span>ify</span>
            </span>
          </Link>

          <button
            type="button"
            className="dash-sidebar__close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="dash-sidebar__nav">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `dash-sidebar__link ${isActive ? 'dash-sidebar__link--active' : ''}`
                }
              >
                <Icon size={19} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="dash-sidebar__footer">
          <button
            type="button"
            className="dash-sidebar__logout"
            onClick={onLogout}
          >
            <LogOut size={19} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
