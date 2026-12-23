import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import './NotificationDropdown.css';

function NotificationDropdown({
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="notif-wrap" ref={containerRef}>
      <button
        type="button"
        className="dash-topbar__icon-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="notif-panel" role="region" aria-label="Notifications list">
          <div className="notif-panel__header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                className="notif-panel__mark-all"
                onClick={onMarkAllRead}
              >
                <CheckCheck size={15} aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="notif-panel__list">
            {notifications.length === 0 ? (
              <p className="notif-panel__empty">No notifications yet.</p>
            ) : (
              notifications.map((item) => (
                <div
                  key={item._id}
                  className={`notif-item ${!item.isRead ? 'notif-item--unread' : ''}`}
                >
                  <div className="notif-item__content">
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                    <time>
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </div>
                  {!item.isRead && (
                    <button
                      type="button"
                      className="notif-item__read-btn"
                      onClick={() => onMarkRead(item._id)}
                      title="Mark as read"
                      aria-label={`Mark "${item.title}" as read`}
                    >
                      <Check size={15} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationDropdown;
