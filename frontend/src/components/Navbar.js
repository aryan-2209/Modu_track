import React, { useState } from 'react';
import '../styles/navbar.css';
import { FiLogOut, FiUser } from 'react-icons/fi';

function Navbar({ user, onLogout }) {
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    onLogout();
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h1>ModuTrack</h1>
          <p>Satellite Hardware Control System</p>
        </div>
        
        <div className="navbar-user">
          <span className="user-name">{user?.username || 'User'}</span>
          <div className="user-menu">
            <button 
              className="user-button"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <FiUser size={20} />
            </button>
            
            {showUserMenu && (
              <div className="user-dropdown">
                <div className="user-info">
                  <p><strong>Role:</strong> {user?.role || 'Unknown'}</p>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                  <FiLogOut size={18} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
