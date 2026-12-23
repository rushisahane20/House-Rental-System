import { Link, NavLink } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  Compass,
  CalendarCheck,
  Heart,
  MessageSquare,
  Wrench,
  User,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import './DashboardSidebar.css';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/dashboard/tenant', icon: LayoutDashboard, end: true },
  { label: 'Explore Properties', to: '/explore', icon: Compass },
  { label: 'My Bookings', to: '/dashboard/tenant/bookings', icon: CalendarCheck },
  { label: 'Saved Properties', to: '/dashboard/tenant/saved', icon: Heart },
  { label: 'Messages', to: '/dashboard/tenant/messages', icon: MessageSquare },
  { label: 'Maintenance', to: '/dashboard/tenant/maintenance', icon: Wrench },
  { label: 'My Profile', to: '/dashboard/tenant/profile', icon: User },
  { label: 'Settings', to: '/dashboard/tenant/settings', icon: Settings },
];

function DashboardSidebar({ isOpen, onClose, onLogout }) {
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
        aria-label="Tenant Dashboard Sidebar"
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
          {SIDEBAR_ITEMS.map((item) => {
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

export default DashboardSidebar;
