import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import ThemeToggle from '../ThemeToggle';
import { resolveMediaUrl } from '../../services/tenantService';
import './DashboardNavbar.css';

function DashboardNavbar({
  title,
  user,
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  onOpenSidebar,
  onLogout,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const avatarUrl = resolveMediaUrl(user?.profileImage);
  const initials = (user?.name || 'T')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="dash-topbar">
      <div className="dash-topbar__left">
        <button
          type="button"
          className="dash-topbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation sidebar"
        >
          <Menu size={22} />
        </button>
        <h1 className="dash-topbar__title">{title}</h1>
      </div>

      <div className="dash-topbar__right">
        <ThemeToggle />
        <button
          type="button"
          className="dash-topbar__icon-btn"
          onClick={() => navigate('/explore')}
          aria-label="Search properties"
          title="Explore Properties"
        >
          <Search size={19} />
        </button>

        <NotificationDropdown
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkRead={onMarkRead}
          onMarkAllRead={onMarkAllRead}
        />

        <div className="dash-profile-menu" ref={dropdownRef}>
          <button
            type="button"
            className="dash-profile-trigger"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
          >
            <span className="dash-profile-avatar">
              {avatarUrl ? (
                <img src={avatarUrl} alt={user?.name || 'Tenant'} />
              ) : (
                initials
              )}
            </span>
            <span className="dash-profile-meta">
              <strong>{user?.name}</strong>
              <span>Tenant</span>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>

          {dropdownOpen && (
            <div className="dash-profile-dropdown">
              <Link
                to="/dashboard/tenant/profile"
                className="dash-profile-dropdown__item"
                onClick={() => setDropdownOpen(false)}
              >
                <User size={16} aria-hidden="true" />
                My Profile
              </Link>
              <Link
                to="/dashboard/tenant/settings"
                className="dash-profile-dropdown__item"
                onClick={() => setDropdownOpen(false)}
              >
                <Settings size={16} aria-hidden="true" />
                Settings
              </Link>
              <div className="dash-profile-dropdown__divider" />
              <button
                type="button"
                className="dash-profile-dropdown__item dash-profile-dropdown__item--danger"
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default DashboardNavbar;
