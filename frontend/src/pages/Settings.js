import React from 'react';
import '../styles/settings.css';

function Settings() {
  return (
    <div className="settings-page">
      <h1>Settings</h1>
      
      <div className="settings-section">
        <h2>System Configuration</h2>
        <div className="setting-item">
          <label>SNMP Version</label>
          <select defaultValue="2c">
            <option value="1">SNMP v1</option>
            <option value="2c">SNMP v2c</option>
            <option value="3">SNMP v3</option>
          </select>
        </div>

        <div className="setting-item">
          <label>Monitoring Interval (seconds)</label>
          <input type="number" defaultValue="5" min="1" />
        </div>

        <div className="setting-item">
          <label>Alert Threshold (%)</label>
          <input type="number" defaultValue="80" min="0" max="100" />
        </div>

        <button className="btn btn-primary">Save Settings</button>
      </div>

      <div className="settings-section">
        <h2>About</h2>
        <p>ModuTrack v1.0.0</p>
        <p>Satellite Hardware Control and Monitoring System</p>
        <p>Developed at DRDO - Defence Electronics Applications Laboratory (DEAL), Dehradun</p>
      </div>
    </div>
  );
}

export default Settings;
