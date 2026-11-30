import React, { useState, useEffect } from 'react';
import { NotificationBell } from '../NotificationCenter';
import './AdminLayout.css';

// Sleek stroke icons styled to match the reference design mockup
const AdminIcons = {
  Dashboard: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </svg>
  ),
  Product: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  Orders: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  ),
  Customers: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Analytics: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  Inventory: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3h18v18H3z" rx="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="3" y1="15" x2="21" y2="15" />
      <line x1="9" y1="9" x2="9" y2="21" />
      <line x1="15" y1="9" x2="15" y2="21" />
    </svg>
  ),
  Transactions: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  Coupons: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="5" x2="5" y2="19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  ),
  Marketing: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  ),
  Reviews: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Messages: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M7 18v3l4-3" />
    </svg>
  ),
  HelpCenter: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  Logout: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Settings: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Search: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Menu: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  Close: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  ChevronDown: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
};

function AdminLayout({ children, currentUser, onLogout, activeSection = 'dashboard' }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarCollapsed(true);
        setMobileMenuOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileMenuOpen && !event.target.closest('.admin-sidebar') && !event.target.closest('.mobile-menu-toggle')) {
        setMobileMenuOpen(false);
      }
      if (profileDropdownOpen && !event.target.closest('.admin-profile-dropdown')) {
        setProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen, profileDropdownOpen]);

  // Grouped Navigation structure matching the reference design layout
  const navigationGroups = [
    {
      groupTitle: 'Core Navigation',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: AdminIcons.Dashboard },
        { id: 'products', label: 'Product', icon: AdminIcons.Product },
        { id: 'orders', label: 'Orders', icon: AdminIcons.Orders },
        { id: 'customers', label: 'Customers', icon: AdminIcons.Customers },
        { id: 'analytics', label: 'Analytics', icon: AdminIcons.Analytics },
        { id: 'inventory', label: 'Inventory', icon: AdminIcons.Inventory },
      ]
    },
    {
      groupTitle: 'Financial & Marketing',
      items: [
        { id: 'returns', label: 'Transactions', icon: AdminIcons.Transactions },
        { id: 'coupons', label: 'Discounts & Coupons', icon: AdminIcons.Coupons },
        { id: 'categories', label: 'Marketing', icon: AdminIcons.Marketing },
      ]
    },
    {
      groupTitle: 'Content & Settings',
      items: [
        { id: 'reviews', label: 'Reviews', icon: AdminIcons.Reviews },
        { id: 'settings', label: 'Messages / Support', icon: AdminIcons.Messages },
      ]
    }
  ];

  const allNavItems = navigationGroups.flatMap(g => g.items);

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileMenuOpen(!mobileMenuOpen);
    } else {
      setSidebarCollapsed(!sidebarCollapsed);
    }
  };

  const handleNavigation = (sectionId) => {
    if (window.AdminNavigationHandler) {
      window.AdminNavigationHandler(sectionId);
    }
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };

  // Check if item is active (including aliases)
  const isItemActive = (itemId) => {
    if (activeSection === itemId) return true;
    if (itemId === 'dashboard' && activeSection === 'dashboard') return true;
    if (itemId === 'analytics' && activeSection === 'analytics') return true;
    if (itemId === 'returns' && (activeSection === 'returns' || activeSection === 'transactions')) return true;
    if (itemId === 'categories' && (activeSection === 'categories' || activeSection === 'marketing')) return true;
    if (itemId === 'settings' && (activeSection === 'settings' || activeSection === 'support')) return true;
    return false;
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">👑</div>
            {!sidebarCollapsed && (
              <div className="logo-text">
                <h1>SOLEVIBE</h1>
                <span>Atelier Admin</span>
              </div>
            )}
          </div>
        </div>

        {/* Grouped Sidebar Navigation */}
        <nav className="sidebar-nav">
          {navigationGroups.map((group, gIdx) => (
            <div key={gIdx} className="nav-group">
              {!sidebarCollapsed && (
                <div className="nav-group-title">{group.groupTitle}</div>
              )}
              <div className="nav-section-items">
                {group.items.map(item => (
                  <button
                    key={item.id}
                    className={`nav-item ${isItemActive(item.id) ? 'active' : ''}`}
                    onClick={() => handleNavigation(item.id)}
                    title={sidebarCollapsed ? item.label : ''}
                  >
                    <item.icon />
                    {!sidebarCollapsed && <span>{item.label}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Bottom Divider & Action Items */}
          <div className="nav-divider" />

          <div className="nav-bottom-group">
            <button
              className={`nav-item ${activeSection === 'help' ? 'active' : ''}`}
              onClick={() => handleNavigation('settings')}
              title={sidebarCollapsed ? 'Help Center' : ''}
            >
              <AdminIcons.HelpCenter />
              {!sidebarCollapsed && <span>Help Center</span>}
            </button>

            <button
              className="nav-item nav-logout"
              onClick={onLogout}
              title={sidebarCollapsed ? 'Logout' : ''}
            >
              <span className="nav-logout-icon">
                <AdminIcons.Logout />
              </span>
              {!sidebarCollapsed && <span>Logout</span>}
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        {/* Top Header */}
        <header className="admin-header">
          <div className="header-left">
            <button 
              className="mobile-menu-toggle"
              onClick={toggleSidebar}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <AdminIcons.Close /> : <AdminIcons.Menu />}
            </button>

            <div className="header-breadcrumb">
              <span className="breadcrumb-home">Admin</span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-current">
                {allNavItems.find(item => item.id === activeSection)?.label || (activeSection.charAt(0).toUpperCase() + activeSection.slice(1))}
              </span>
            </div>
          </div>

          <div className="header-right">
            <div className="header-search">
              <AdminIcons.Search />
              <input 
                type="text" 
                placeholder="Search catalog, orders, customers..." 
                className="search-input"
              />
            </div>

            <NotificationBell onNavigate={handleNavigation} />

            <div className="admin-profile-dropdown">
              <button 
                className="profile-trigger"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              >
                <div className="profile-avatar">
                  {currentUser?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <span className="profile-name">{currentUser?.name || 'Admin'}</span>
                <AdminIcons.ChevronDown />
              </button>

              {profileDropdownOpen && (
                <div className="profile-dropdown-menu">
                  <div className="dropdown-header">
                    <div className="dropdown-avatar">
                      {currentUser?.name?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="dropdown-info">
                      <div className="dropdown-name">{currentUser?.name || 'Admin'}</div>
                      <div className="dropdown-email">{currentUser?.email || 'admin@solevibe.com'}</div>
                    </div>
                  </div>
                  
                  <div className="dropdown-divider"></div>
                  
                  <button className="dropdown-item" onClick={() => handleNavigation('settings')}>
                    <AdminIcons.Settings />
                    Settings
                  </button>
                  
                  <div className="dropdown-divider"></div>
                  
                  <button className="dropdown-item dropdown-logout" onClick={onLogout}>
                    <AdminIcons.Logout />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="admin-content">
          {children}
        </div>
      </main>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)}></div>}
    </div>
  );
}

export default AdminLayout;
