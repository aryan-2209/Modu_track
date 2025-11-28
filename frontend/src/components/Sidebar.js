import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/sidebar.css';
import { FiHome, FiHardDrive, FiFileText, FiSettings, FiHelpCircle } from 'react-icons/fi';

function Sidebar() {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: FiHome },
    { path: '/devices', label: 'Devices', icon: FiHardDrive },
    { path: '/logs', label: 'Logs', icon: FiFileText },
    { path: '/settings', label: 'Settings', icon: FiSettings },
    { path: '/chatbot', label: 'May I Help You', icon: FiHelpCircle }
  ];

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
