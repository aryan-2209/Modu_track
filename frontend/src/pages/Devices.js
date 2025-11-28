import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { deviceService } from '../services/apiService';
import '../styles/devices.css';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';

function Devices() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDevice, setNewDevice] = useState({
    name: '',
    type: 'DVB-Modulator',
    ipAddress: '',
    port: 161,
    snmpCommunity: 'public'
  });

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const response = await deviceService.getAll();
      setDevices(response.data);
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDevice = async (e) => {
    e.preventDefault();
    try {
      await deviceService.create(newDevice);
      setNewDevice({
        name: '',
        type: 'DVB-Modulator',
        ipAddress: '',
        port: 161,
        snmpCommunity: 'public'
      });
      setShowAddForm(false);
      fetchDevices();
    } catch (error) {
      console.error('Error adding device:', error);
    }
  };

  const handleDeleteDevice = async (id) => {
    if (window.confirm('Are you sure you want to delete this device?')) {
      try {
        await deviceService.delete(id);
        fetchDevices();
      } catch (error) {
        console.error('Error deleting device:', error);
      }
    }
  };

  return (
    <div className="devices-page">
      <div className="page-header">
        <h1>Devices</h1>
        <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
          <FiPlus /> Add Device
        </button>
      </div>

      {showAddForm && (
        <form className="device-form" onSubmit={handleAddDevice}>
          <div className="form-grid">
            <div className="form-group">
              <label>Device Name</label>
              <input
                type="text"
                value={newDevice.name}
                onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Device Type</label>
              <select
                value={newDevice.type}
                onChange={(e) => setNewDevice({ ...newDevice, type: e.target.value })}
              >
                <option>DVB-Modulator</option>
                <option>DVB-Demodulator</option>
                <option>Radyne-Modem</option>
              </select>
            </div>

            <div className="form-group">
              <label>IP Address</label>
              <input
                type="text"
                value={newDevice.ipAddress}
                onChange={(e) => setNewDevice({ ...newDevice, ipAddress: e.target.value })}
                placeholder="192.168.1.1"
                required
              />
            </div>

            <div className="form-group">
              <label>Port</label>
              <input
                type="number"
                value={newDevice.port}
                onChange={(e) => setNewDevice({ ...newDevice, port: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Add Device</button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowAddForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="devices-grid">
        {loading ? (
          <div className="loading">Loading devices...</div>
        ) : devices.length === 0 ? (
          <div className="empty-state">No devices found. Add one to get started!</div>
        ) : (
          devices.map(device => (
            <div key={device._id} className="device-card">
              <Link to={`/devices/${device._id}`} className="device-card-link">
                <h3>{device.name}</h3>
              </Link>
              <div className="device-details">
                <p><strong>Type:</strong> {device.type}</p>
                <p><strong>IP:</strong> {device.ipAddress}</p>
                <p><strong>Port:</strong> {device.port}</p>
                <div className={`status badge-${device.status}`}>{device.status}</div>
              </div>
              <div className="device-actions">
                <Link to={`/devices/${device._id}`} className="btn-icon">
                  <FiEdit2 />
                </Link>
                <button
                  className="btn-icon delete"
                  onClick={() => handleDeleteDevice(device._id)}
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Devices;
