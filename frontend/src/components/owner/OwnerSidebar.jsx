import { Link, NavLink } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  Home,
  PlusCircle,
  ClipboardList,
  KeyRound,
  MessageSquare,
  Wrench,
  UserCog,
  LogOut,
  X,
} from 'lucide-react';
import '../dashboard/DashboardSidebar.css';

const OWNER_NAV_ITEMS = [
  { label: 'Overview', to: '/dashboard/owner', icon: LayoutDashboard, end: true },
  { label: 'My Properties', to: '/dashboard/owner/properties', icon: Home },
  { label: 'Add New Property', to: '/dashboard/owner/add-property', icon: PlusCircle },
  { label: 'Booking Requests', to: '/dashboard/owner/bookings', icon: ClipboardList },
  { label: 'Rental Management', to: '/dashboard/owner/rentals', icon: KeyRound },
  { label: 'Messages', to: '/dashboard/owner/messages', icon: MessageSquare },
  { label: 'Maintenance', to: '/dashboard/owner/maintenance', icon: Wrench },
  { label: 'Profile Settings', to: '/dashboard/owner/profile', icon: UserCog },
];

function OwnerSidebar({ isOpen, onClose, onLogout }) {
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
        aria-label="Property Owner Sidebar"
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
          {OWNER_NAV_ITEMS.map((item) => {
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

export default OwnerSidebar;
