import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { deviceService } from '../services/apiService';
import { useSocket } from '../context/SocketContext';
import '../styles/device-detail.css';

function DeviceDetail() {
  const { id } = useParams();
  const socket = useSocket();
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liveData, setLiveData] = useState(null);
  const [isPowerOn, setIsPowerOn] = useState(true);
  const [frequency, setFrequency] = useState(11.5);
  const [powerValue, setPowerValue] = useState(50);
  const [executing, setExecuting] = useState(false);

  const fetchDevice = useCallback(async () => {
    try {
      setLoading(true);
      const response = await deviceService.getById(id);
      setDevice(response.data);
      // Initialize controls from device data - ensure values are numbers
      if (response.data.parameters) {
        const freq = parseFloat(response.data.parameters.frequency) || 11.5;
        const power = parseInt(response.data.parameters.rfPower) || 50;
        setFrequency(freq);
        setPowerValue(power);
      }
    } catch (error) {
      console.error('Error fetching device:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDevice();
  }, [fetchDevice]);

  useEffect(() => {
    if (socket) {
      socket.emit('monitor_device', id);
      socket.on('device_update', (data) => {
        if (data.deviceId === id) {
          setLiveData(data.parameters);
        }
      });

      return () => {
        socket.off('device_update');
      };
    }
  }, [socket, id]);

  const executeCommand = async (command, parameters = {}) => {
    try {
      setExecuting(true);
      const response = await deviceService.execute(id, command, parameters);
      alert(`✓ Success: ${response.data.result.message}`);
      // Refresh device data after command
      await fetchDevice();
      return true;
    } catch (error) {
      alert(`✗ Error: ${error.response?.data?.error || error.message}`);
      return false;
    } finally {
      setExecuting(false);
    }
  };

  const handlePowerToggle = async () => {
    const command = isPowerOn ? 'power_off' : 'power_on';
    const success = await executeCommand(command);
    if (success) {
      setIsPowerOn(!isPowerOn);
    }
  };

  const handleFrequencyChange = async (newFrequency) => {
    const numericFreq = parseFloat(newFrequency);
    const success = await executeCommand('set_frequency', { frequency: numericFreq });
    if (success) {
      setFrequency(numericFreq);
    }
  };

  const handlePowerValueChange = async (newPower) => {
    const numericPower = parseInt(newPower);
    const success = await executeCommand('set_power', { power: numericPower });
    if (success) {
      setPowerValue(numericPower);
    }
  };

  const getDeviceDescription = () => {
    if (!device) return '';
    
    const descriptions = {
      'DVB-Modulator': {
        name: 'DVB-Modulator',
        description: 'A DVB (Digital Video Broadcasting) modulator converts digital video signals into modulated RF (radio frequency) signals for transmission. It is essential for satellite uplink operations, enabling the transmission of video content to satellites.',
        specs: {
          frequencyRange: '10.7 - 12.75 GHz',
          maxPower: '2000 W',
          modulation: 'QPSK, 8PSK, 16APSK',
          dataRate: 'Up to 50 Mbps'
        }
      },
      'DVB-Demodulator': {
        name: 'DVB-Demodulator',
        description: 'A DVB demodulator receives and demodulates satellite signals, converting RF signals back into digital video streams. It is crucial for satellite downlink operations, allowing the reception and processing of satellite-transmitted content.',
        specs: {
          frequencyRange: '10.95 - 12.75 GHz',
          noiseTemperature: '< 0.6 dB',
          modulation: 'QPSK, 8PSK, 16APSK',
          dataRate: 'Up to 50 Mbps'
        }
      },
      'Radyne-Modem': {
        name: 'Radyne Modem',
        description: 'Radyne Modems are advanced satellite communication terminals designed for high-performance data transmission. They support both TDMA (Time Division Multiple Access) and SCPC (Single Channel Per Carrier) modes for reliable satellite communications.',
        specs: {
          frequencyRange: '10.95 - 12.75 GHz',
          modulation: 'QPSK, 8PSK, 16APSK, 32APSK',
          dataRate: 'Up to 64 Mbps',
          redundancy: 'Built-in backup systems'
        }
      }
    };

    const deviceType = device.type || 'DVB-Modulator';
    return descriptions[deviceType] || descriptions['Modulator'];
  };

  if (loading) return <div className="loading">Loading device...</div>;
  if (!device) return <div className="error">Device not found</div>;

  const displayData = liveData || device.parameters;
  const deviceInfo = getDeviceDescription();

  return (
    <div className="device-detail">
      <h1>{device.name}</h1>
      
      <div className="detail-grid">
        {/* Device Information Section */}
        <div className="detail-section">
          <h2>Device Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Type:</span>
              <span className="value">{deviceInfo.name}</span>
            </div>
            <div className="info-item">
              <span className="label">IP Address:</span>
              <span className="value">{device.ipAddress}</span>
            </div>
            <div className="info-item">
              <span className="label">Port:</span>
              <span className="value">{device.port}</span>
            </div>
            <div className="info-item">
              <span className="label">Status:</span>
              <span className={`status-badge ${device.status}`}>{device.status}</span>
            </div>
          </div>
          <div className="device-description">
            <h3>About This Device</h3>
            <p>{deviceInfo.description}</p>
            <h4>Specifications:</h4>
            <ul>
              {Object.entries(deviceInfo.specs).map(([key, value]) => (
                <li key={key}>
                  <strong>{key.replace(/([A-Z])/g, ' $1')}:</strong> {value}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Live Parameters Section */}
        <div className="detail-section">
          <h2>Live Parameters</h2>
          <div className="parameters-grid">
            <div className="param">
              <p className="param-label">RF Power</p>
              <p className="param-value">{displayData?.rfPower?.toFixed(2) || 'N/A'}%</p>
            </div>
            <div className="param">
              <p className="param-label">Frequency</p>
              <p className="param-value">{displayData?.frequency?.toFixed(2) || 'N/A'} GHz</p>
            </div>
            <div className="param">
              <p className="param-label">Temperature</p>
              <p className="param-value">{displayData?.temperature?.toFixed(2) || 'N/A'}°C</p>
            </div>
            <div className="param">
              <p className="param-label">Signal Strength</p>
              <p className="param-value">{displayData?.signalStrength?.toFixed(2) || 'N/A'} dBm</p>
            </div>
            <div className="param">
              <p className="param-label">Input Level</p>
              <p className="param-value">{displayData?.inputLevel?.toFixed(2) || 'N/A'} dBm</p>
            </div>
            <div className="param">
              <p className="param-label">Output Level</p>
              <p className="param-value">{displayData?.outputLevel?.toFixed(2) || 'N/A'} dBm</p>
            </div>
          </div>
        </div>

        {/* Device Controls Section */}
        <div className="detail-section">
          <h2>Device Controls</h2>
          
          {/* Power Control */}
          <div className="control-group">
            <h3>Power Management</h3>
            <div className="power-control">
              <label className="control-label">Device Power</label>
              <button
                className={`power-button ${isPowerOn ? 'power-on' : 'power-off'}`}
                onClick={handlePowerToggle}
                disabled={executing}
              >
                {isPowerOn ? '⚡ Power ON' : '⏻ Power OFF'}
              </button>
              <p className="control-status">
                Current Status: <strong>{isPowerOn ? 'ON' : 'OFF'}</strong>
              </p>
            </div>
          </div>

          {/* Frequency Control */}
          <div className="control-group">
            <h3>Frequency Adjustment</h3>
            <div className="slider-control">
              <label className="control-label">Frequency (GHz)</label>
              <div className="slider-container">
                <input
                  type="range"
                  min="10.7"
                  max="12.75"
                  step="0.01"
                  value={frequency}
                  onChange={(e) => handleFrequencyChange(e.target.value)}
                  disabled={executing}
                  className="frequency-slider"
                />
                <input
                  type="number"
                  min="10.7"
                  max="12.75"
                  step="0.01"
                  value={frequency}
                  onChange={(e) => handleFrequencyChange(e.target.value)}
                  disabled={executing}
                  className="frequency-input"
                />
              </div>
              <div className="slider-info">
                <p>Current: <strong>{parseFloat(frequency).toFixed(2)} GHz</strong></p>
                <p className="info-text">Adjustable Range: 10.7 - 12.75 GHz</p>
              </div>
            </div>
          </div>

          {/* Power Value Control */}
          <div className="control-group">
            <h3>RF Power Level</h3>
            <div className="slider-control">
              <label className="control-label">Power Output (%)</label>
              <div className="slider-container">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={powerValue}
                  onChange={(e) => handlePowerValueChange(e.target.value)}
                  disabled={executing}
                  className="power-slider"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={powerValue}
                  onChange={(e) => handlePowerValueChange(e.target.value)}
                  disabled={executing}
                  className="power-input"
                />
              </div>
              <div className="slider-info">
                <p>Current: <strong>{powerValue}%</strong></p>
                <p className="info-text">Adjustable Range: 0 - 100%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Section */}
        <div className="detail-section">
          <h2>Additional Actions</h2>
          <div className="actions">
            <button
              className="btn btn-primary"
              onClick={() => executeCommand('get_status')}
              disabled={executing}
            >
              Get Status
            </button>
            <button
              className="btn btn-primary"
              onClick={() => executeCommand('get_parameters')}
              disabled={executing}
            >
              Refresh Parameters
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => executeCommand('reboot')}
              disabled={executing}
            >
              Reboot Device
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeviceDetail;
