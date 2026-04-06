import React, { useContext, useState } from 'react';
import { Sun, Moon, LogOut, Search, Bell, Settings, User, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = ({ isLoginPage = false, onMenuToggle, basePath = '' }) => {
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [dark, setDark] = useState(document.body.classList.contains('dark'));
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const toggleTheme = () => {
    document.body.classList.toggle('dark');
    setDark(!dark);
  };

  if (isLoginPage) {
    return (
      <header className="navbar login-navbar">
        <div className="navbar-brand">
          <div className="brand-icon">
            <img src="/logo.jpeg" alt="Prime AutoCare Pvt Ltd." className="brand-icon-image" />
          </div>
          <div className="brand-text">
            <div className="brand-title">Prime AutoCare Pvt Ltd.</div>
            <div className="brand-subtitle">Professional Auto Care & Management</div>
          </div>
        </div>
        <div className="navbar-actions">
          <button className="icon-btn theme-toggle" onClick={toggleTheme} title={dark ? 'Light Mode' : 'Dark Mode'}>
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="navbar main-navbar">
      <div className="navbar-left">
        <button type="button" className="mobile-menu-btn" onClick={onMenuToggle} aria-label="Open menu">
          <Menu size={24} />
        </button>
        
        <div className="navbar-search">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search customers, vehicles, bookings..." 
            className="search-input"
          />
          <kbd className="search-kbd">⌘K</kbd>
        </div>
      </div>

      <div className="navbar-right">
        {/* Notifications */}
        <div className="navbar-item notification-wrapper">
          <button 
            className="icon-btn notification-btn" 
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
          >
            <Bell size={20} />
            <span className="notification-badge">3</span>
          </button>
          
          {showNotifications && (
            <div className="dropdown-menu notifications-dropdown">
              <div className="dropdown-header">
                <h4>Notifications</h4>
                <button className="text-btn">Mark all read</button>
              </div>
              <div className="notification-list">
                <div className="notification-item unread">
                  <div className="notification-icon">🔧</div>
                  <div className="notification-content">
                    <div className="notification-title">New service booking</div>
                    <div className="notification-time">5 minutes ago</div>
                  </div>
                </div>
                <div className="notification-item">
                  <div className="notification-icon">📦</div>
                  <div className="notification-content">
                    <div className="notification-title">Low stock alert: Brake Pads</div>
                    <div className="notification-time">1 hour ago</div>
                  </div>
                </div>
                <div className="notification-item">
                  <div className="notification-icon">✅</div>
                  <div className="notification-content">
                    <div className="notification-title">Job completed: ABC-1234</div>
                    <div className="notification-time">3 hours ago</div>
                  </div>
                </div>
              </div>
              <div className="dropdown-footer">
                <button className="text-btn">View all notifications</button>
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button className="icon-btn theme-toggle" onClick={toggleTheme} title={dark ? 'Light Mode' : 'Dark Mode'}>
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Profile Dropdown */}
        <div className="navbar-item profile-wrapper">
          <button 
            className="profile-btn" 
            onClick={() => setShowProfile(!showProfile)}
          >
            <div className="profile-avatar">
              {user?.firstName?.charAt(0) || 'U'}
            </div>
            <div className="profile-info">
              <div className="profile-name">{user?.firstName || 'Guest'} {user?.lastName || ''}</div>
              <div className="profile-role">{user?.role || 'User'}</div>
            </div>
          </button>

          {showProfile && (
            <div className="dropdown-menu profile-dropdown">
              <div className="dropdown-header profile-header">
                <div className="profile-avatar large">
                  {user?.firstName?.charAt(0) || 'U'}
                </div>
                <div>
                  <div className="profile-name">{user?.firstName || 'Guest'} {user?.lastName || ''}</div>
                  <div className="profile-email">{user?.email || 'user@example.com'}</div>
                </div>
              </div>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item" onClick={() => { setShowProfile(false); navigate(`${basePath}/profile`); }}>
                <User size={16} />
                <span>My Profile</span>
              </button>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item logout" onClick={logout}>
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
