import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import DeviceDetail from './pages/DeviceDetail';
import Logs from './pages/Logs';
import Settings from './pages/Settings';
import Chatbot from './pages/Chatbot';
import Login from './pages/Login';
import { AuthContext } from './context/AuthContext';
import { SocketContext } from './context/SocketContext';
import { io } from 'socket.io-client';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      setIsAuthenticated(true);
      setUser(JSON.parse(user));
      
      // Initialize Socket.IO connection
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: { token }
      });
      
      newSocket.on('connect', () => {
        console.log('Connected to server');
      });
      
      setSocket(newSocket);
    }
  }, []);

  const handleLogin = (userData, token) => {
    setIsAuthenticated(true);
    setUser(userData);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    
    // Initialize Socket.IO after login
    const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
      auth: { token }
    });
    setSocket(newSocket);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (socket) {
      socket.disconnect();
    }
  };

  return (
    <Router>
      <AuthContext.Provider value={{ user, isAuthenticated, onLogout: handleLogout }}>
        <SocketContext.Provider value={socket}>
          {!isAuthenticated ? (
            <Routes>
              <Route path="*" element={<Login onLogin={handleLogin} />} />
            </Routes>
          ) : (
            <div className="app">
              <Navbar user={user} onLogout={handleLogout} />
              <div className="app-container">
                <Sidebar />
                <main className="app-content">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/devices" element={<Devices />} />
                    <Route path="/devices/:id" element={<DeviceDetail />} />
                    <Route path="/logs" element={<Logs />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/chatbot" element={<Chatbot />} />
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </main>
              </div>
            </div>
          )}
        </SocketContext.Provider>
      </AuthContext.Provider>
    </Router>
  );
}

export default App;
