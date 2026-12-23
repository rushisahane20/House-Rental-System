import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  Menu,
  X,
  User,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Houses', to: '/explore' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" aria-label="Rentify Home">
          <span className="navbar__logo-mark">
            <Building2 size={20} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="navbar__logo-text">
            Rent<span>ify</span>
          </span>
        </Link>

        <nav className="navbar__nav" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink
              to={`/dashboard/${user.role}`}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
            >
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="navbar__actions">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="btn btn--ghost navbar__auth-btn">
                <User size={16} aria-hidden="true" />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                className="btn btn--outline navbar__auth-btn"
                onClick={handleLogout}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--ghost navbar__auth-btn">
                Login
              </Link>
              <Link to="/signup" className="btn btn--accent navbar__auth-btn">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar__menu-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        className={`navbar__mobile-menu ${mobileMenuOpen ? 'navbar__mobile-menu--open' : ''}`}
      >
        <div className="container navbar__mobile-inner">
          <nav className="navbar__mobile-links" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {isAuthenticated && (
              <>
                <NavLink
                  to={`/dashboard/${user.role}`}
                  className={({ isActive }) =>
                    `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                  }
                >
                  <LayoutDashboard size={16} style={{ marginRight: 8, verticalAlign: '-3px' }} />
                  Dashboard
                </NavLink>
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                  }
                >
                  <User size={16} style={{ marginRight: 8, verticalAlign: '-3px' }} />
                  My Profile
                </NavLink>
              </>
            )}
          </nav>

          <div className="navbar__mobile-actions">
            {isAuthenticated ? (
              <button
                type="button"
                className="btn btn--outline navbar__mobile-btn"
                style={{ gridColumn: '1 / -1' }}
                onClick={handleLogout}
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn--outline navbar__mobile-btn">
                  Login
                </Link>
                <Link to="/signup" className="btn btn--accent navbar__mobile-btn">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
