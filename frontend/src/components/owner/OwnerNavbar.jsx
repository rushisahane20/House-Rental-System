import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search, ChevronDown, UserCog, LogOut, PlusCircle } from 'lucide-react';
import NotificationDropdown from '../dashboard/NotificationDropdown';
import ThemeToggle from '../ThemeToggle';
import { resolveMediaUrl } from '../../services/tenantService';
import '../dashboard/DashboardNavbar.css';
import './OwnerNavbar.css';

function OwnerNavbar({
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
  const initials = (user?.name || 'O')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    navigate('/dashboard/owner/properties');
  };

  return (
    <header className="dash-topbar">
      <div className="dash-topbar__left">
        <button
          type="button"
          className="dash-topbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open owner sidebar"
        >
          <Menu size={22} />
        </button>
        <h1 className="dash-topbar__title">{title}</h1>
      </div>

      <form className="owner-topbar-search" onSubmit={handleSearchSubmit}>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          placeholder="Search your properties..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search owner properties"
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
                <img src={avatarUrl} alt={user?.name || 'Owner'} />
              ) : (
                initials
              )}
            </span>
            <span className="dash-profile-meta">
              <strong>{user?.name}</strong>
              <span>Property Owner</span>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>

          {dropdownOpen && (
            <div className="dash-profile-dropdown">
              <Link
                to="/dashboard/owner/add-property"
                className="dash-profile-dropdown__item"
                onClick={() => setDropdownOpen(false)}
              >
                <PlusCircle size={16} aria-hidden="true" />
                Add New Property
              </Link>
              <Link
                to="/dashboard/owner/profile"
                className="dash-profile-dropdown__item"
                onClick={() => setDropdownOpen(false)}
              >
                <UserCog size={16} aria-hidden="true" />
                Profile Settings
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

export default OwnerNavbar;
