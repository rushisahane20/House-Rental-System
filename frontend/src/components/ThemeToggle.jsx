import { Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useApp();

  return (
    <button
      type="button"
      className={`dash-topbar__icon-btn ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light Mode' : 'Dark Mode'}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}

export default ThemeToggle;
