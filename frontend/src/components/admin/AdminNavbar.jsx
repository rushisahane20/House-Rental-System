import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search, ChevronDown, Settings, LogOut, ShieldCheck } from 'lucide-react';
import NotificationDropdown from '../dashboard/NotificationDropdown';
import ThemeToggle from '../ThemeToggle';
import { resolveMediaUrl } from '../../services/tenantService';
import '../dashboard/DashboardNavbar.css';
import '../owner/OwnerNavbar.css';

function AdminNavbar({
  title,
  user,
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  onOpenSidebar,
  onLogout,
  searchQuery,
  onSearchChange,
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
  const initials = (user?.name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    navigate('/dashboard/admin/users');
  };

  return (
    <header className="dash-topbar">
      <div className="dash-topbar__left">
        <button
          type="button"
          className="dash-topbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open admin sidebar"
        >
          <Menu size={22} />
        </button>
        <h1 className="dash-topbar__title">{title}</h1>
      </div>

      <form className="owner-topbar-search" onSubmit={handleSearchSubmit}>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          placeholder="Search users, owners, properties..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search admin panel"
        />
      </form>

      <div className="dash-topbar__right">
        <ThemeToggle />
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
                <img src={avatarUrl} alt={user?.name || 'Admin'} />
              ) : (
                initials
              )}
            </span>
            <span className="dash-profile-meta">
              <strong>{user?.name}</strong>
              <span>Administrator</span>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>

          {dropdownOpen && (
            <div className="dash-profile-dropdown">
              <Link
                to="/dashboard/admin/approvals"
                className="dash-profile-dropdown__item"
                onClick={() => setDropdownOpen(false)}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                Property Approvals
              </Link>
              <Link
                to="/dashboard/admin/settings"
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

export default AdminNavbar;
