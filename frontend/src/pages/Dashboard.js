import React, { useState, useEffect } from 'react';
import { deviceService, logsService } from '../services/apiService';
import { useSocket } from '../context/SocketContext';
import '../styles/dashboard.css';
import { FiRefreshCw, FiTrendingUp, FiActivity } from 'react-icons/fi';

function Dashboard() {
  const socket = useSocket();
  const [devices, setDevices] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    
    if (socket) {
      socket.on('device_update', (data) => {
        console.log('Device update:', data);
      });
    }

    return () => {
      if (socket) {
        socket.off('device_update');
      }
    };
  }, [socket]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [devicesRes, statsRes] = await Promise.all([
        deviceService.getAll(),
        logsService.getStats()
      ]);
      
      setDevices(devicesRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onlineDevices = devices.filter(d => d.status === 'online').length;
  const offlineDevices = devices.filter(d => d.status === 'offline').length;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <button className="refresh-btn" onClick={fetchData} disabled={loading}>
          <FiRefreshCw size={20} />
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon online">
            <FiActivity size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Online Devices</p>
            <p className="stat-value">{onlineDevices}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon offline">
            <FiActivity size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Offline Devices</p>
            <p className="stat-value">{offlineDevices}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FiTrendingUp size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Devices</p>
            <p className="stat-value">{devices.length}</p>
          </div>
        </div>

        {stats && (
          <div className="stat-card">
            <div className="stat-icon">
              <FiTrendingUp size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-label">Success Rate</p>
              <p className="stat-value">{stats.successRate}</p>
            </div>
          </div>
        )}
      </div>

      <div className="devices-section">
        <h2>Device Status</h2>
        <div className="devices-list">
          {loading ? (
            <div className="loading">Loading devices...</div>
          ) : devices.length === 0 ? (
            <div className="empty-state">No devices found. Add a device to get started.</div>
          ) : (
            devices.map(device => (
              <div key={device._id} className="device-card">
                <div className="device-header">
                  <h3>{device.name}</h3>
                  <span className={`status-badge ${device.status}`}>
                    {device.status}
                  </span>
                </div>
                <div className="device-info">
                  <p><strong>Type:</strong> {device.type}</p>
                  <p><strong>IP:</strong> {device.ipAddress}</p>
                  <p><strong>RF Power:</strong> {device.parameters.rfPower?.toFixed(2) || 'N/A'}%</p>
                  <p><strong>Temperature:</strong> {device.parameters.temperature?.toFixed(2) || 'N/A'}°C</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
