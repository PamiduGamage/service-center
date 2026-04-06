import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, Truck, Calendar, FileText, File, Box, BarChart2, X, ChevronLeft, ChevronRight, UserCog } from 'lucide-react';

const ROUTE_PREFIX = '/admin';
const items = [
  { to: `${ROUTE_PREFIX}/dashboard`, label: 'Dashboard', icon: Home, color: '#3b82f6' },
  { to: `${ROUTE_PREFIX}/customers`, label: 'Customers', icon: Users, color: '#8b5cf6' },
  { to: `${ROUTE_PREFIX}/vehicles`, label: 'Vehicles', icon: Truck, color: '#f59e0b' },
  { to: `${ROUTE_PREFIX}/bookings`, label: 'Bookings', icon: Calendar, color: '#10b981' },
  { to: `${ROUTE_PREFIX}/job-cards`, label: 'Job Cards', icon: File, color: '#06b6d4' },
  { to: `${ROUTE_PREFIX}/technicians`, label: 'Technicians', icon: UserCog, color: '#ec4899' },
  { to: `${ROUTE_PREFIX}/inventory`, label: 'Inventory', icon: Box, color: '#ef4444' },
  { to: `${ROUTE_PREFIX}/invoices`, label: 'Invoices', icon: FileText, color: '#14b8a6' },
  { to: `${ROUTE_PREFIX}/reports`, label: 'Reports', icon: BarChart2, color: '#f97316' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        onClose?.(); // Close mobile menu when resizing to desktop
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [onClose]);

  const handleNavClick = () => {
    if (isMobile) {
      onClose?.();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div className="sidebar-overlay" onClick={onClose}></div>
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${isMobile && isOpen ? 'mobile-open' : ''} ${isMobile && !isOpen ? 'mobile-closed' : ''}`}>
        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-logo">
              <img src="/logo.jpeg" alt="Prime AutoCare Pvt Ltd." className="brand-logo-image" />
            </div>
            {!collapsed && (
              <div className="brand-text">
                <div className="brand-name">Prime AutoCare Pvt Ltd.</div>
                <div className="brand-tagline">Service Center Management</div>
              </div>
            )}
          </div>
          
          {/* Close button for mobile */}
          {isMobile && (
            <button type="button" className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">
              <X size={20} />
            </button>
          )}
          
          {/* Collapse toggle for desktop */}
          {!isMobile && (
            <button 
              className="sidebar-toggle-btn" 
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section">
            {!collapsed && <div className="nav-section-label">Main Menu</div>}
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={handleNavClick}
                  title={collapsed ? item.label : ''}
                >
                  <div className="nav-item-icon" style={{ '--icon-color': item.color }}>
                    <Icon size={20} />
                  </div>
                  {!collapsed && (
                    <span className="nav-item-label">{item.label}</span>
                  )}
                  {!collapsed && (
                    <div className="nav-item-indicator"></div>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Version info for collapsed state */}
        {collapsed && (
          <div className="sidebar-version">
            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>v1.0</div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
