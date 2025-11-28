# ModuTrack Demo Devices Guide

## Overview

ModuTrack now comes with 3 pre-configured demo satellite devices that are automatically seeded into the database on first startup. Each device has individual control functionality for power management, frequency adjustment, and RF power level adjustment.

## Demo Devices

### 1. Modulator-01 (DVB-Modulator)

**Description:**
A DVB (Digital Video Broadcasting) modulator converts digital video signals into modulated RF (radio frequency) signals for transmission. It is essential for satellite uplink operations, enabling the transmission of video content to satellites.

**Specifications:**

- **Frequency Range:** 10.7 - 12.75 GHz
- **Maximum Power:** 2000 W
- **Modulation Modes:** QPSK, 8PSK, 16APSK
- **Data Rate:** Up to 50 Mbps

**Default Parameters:**

- IP Address: 192.168.1.10
- SNMP Port: 161
- Frequency: 11.5 GHz
- RF Power: 50%
- Status: Online

**Controls:**

- ⚡ **Power On/Off:** Toggle device power
- 📶 **Frequency Adjustment:** 10.7 - 12.75 GHz range
- 🔊 **RF Power Level:** 0-100% adjustable

---

### 2. Demodulator-01 (DVB-Demodulator)

**Description:**
A DVB demodulator receives and demodulates satellite signals, converting RF signals back into digital video streams. It is crucial for satellite downlink operations, allowing the reception and processing of satellite-transmitted content.

**Specifications:**

- **Frequency Range:** 10.95 - 12.75 GHz
- **Noise Temperature:** < 0.6 dB
- **Modulation Modes:** QPSK, 8PSK, 16APSK
- **Data Rate:** Up to 50 Mbps

**Default Parameters:**

- IP Address: 192.168.1.11
- SNMP Port: 161
- Frequency: 12.0 GHz
- RF Power: 45%
- Status: Online

**Controls:**

- ⚡ **Power On/Off:** Toggle device power
- 📶 **Frequency Adjustment:** 10.95 - 12.75 GHz range
- 🔊 **RF Power Level:** 0-100% adjustable

---

### 3. Radyne-Modem-01 (Radyne Modem)

**Description:**
Radyne Modems are advanced satellite communication terminals designed for high-performance data transmission. They support both TDMA (Time Division Multiple Access) and SCPC (Single Channel Per Carrier) modes for reliable satellite communications.

**Specifications:**

- **Frequency Range:** 10.95 - 12.75 GHz
- **Modulation Modes:** QPSK, 8PSK, 16APSK, 32APSK
- **Data Rate:** Up to 64 Mbps
- **Redundancy:** Built-in backup systems

**Default Parameters:**

- IP Address: 192.168.1.12
- SNMP Port: 161
- Frequency: 11.75 GHz
- RF Power: 60%
- Status: Online

**Controls:**

- ⚡ **Power On/Off:** Toggle device power
- 📶 **Frequency Adjustment:** 10.95 - 12.75 GHz range
- 🔊 **RF Power Level:** 0-100% adjustable

---

## Using the Device Controls

### Accessing Device Details

1. Navigate to the **Devices** page from the main dashboard
2. Click on any device to view its detail page
3. You'll see comprehensive information and live monitoring data

### Device Controls Section

Each device detail page includes an enhanced **Device Controls** section with:

#### Power Management

- **Status Indicator:** Shows current power state (ON/OFF)
- **Power Toggle Button:** Click to turn device power on/off
- **Color Coded:** Green for ON, Red for OFF

#### Frequency Adjustment

- **Frequency Slider:** Smooth adjustment across the device's frequency range
- **Frequency Input Field:** Type exact frequency value in GHz
- **Real-time Feedback:** Shows current frequency and adjustable range
- **Device-specific Ranges:**
  - Modulator: 10.7 - 12.75 GHz
  - Demodulator: 10.95 - 12.75 GHz
  - Radyne: 10.95 - 12.75 GHz

#### RF Power Level

- **Power Slider:** Adjust output power from 0-100%
- **Power Input Field:** Enter exact power percentage
- **Real-time Feedback:** Shows current power level and range
- **All devices:** 0-100% adjustable

### Live Parameters Monitoring

Below the controls, you can see real-time device parameters:

- **RF Power:** Current power output percentage
- **Frequency:** Current operating frequency in GHz
- **Temperature:** Device temperature in Celsius
- **Signal Strength:** Signal strength in dBm
- **Input Level:** Input signal level in dBm
- **Output Level:** Output signal level in dBm

### Additional Actions

Each device also provides quick action buttons:

- **Get Status:** Fetch current device status via SNMP
- **Refresh Parameters:** Update live monitoring parameters
- **Reboot Device:** Restart the device (for maintenance)

---

## Device Type-Specific Features

### Modulator-01

- Optimized for satellite uplink transmission
- Supports multiple modulation formats
- Handles high power RF generation
- Auto-restart on failure capability

### Demodulator-01

- Optimized for satellite downlink reception
- Low noise figure design
- Excellent signal reception in poor conditions
- Auto-restart on failure capability

### Radyne-Modem-01

- Supports both TDMA and SCPC modes
- Most advanced modulation support (32APSK)
- Highest data rate capability (64 Mbps)
- Built-in redundancy systems

---

## Architecture

### Frontend Implementation

**DeviceDetail.js Component:**

- Uses React hooks for state management
- Implements `useCallback` for efficient function memoization
- Manages independent state for each device (power, frequency, power level)
- Integrates with Socket.IO for real-time updates
- Axios service calls for device commands

**Device Controls:**

- Slider controls for frequency and power
- Toggle buttons for power management
- Independent state tracking for each device
- Command execution with error handling

**Styling:**

- Enhanced `device-detail.css` with new control styles
- Responsive grid layout
- Color-coded visual feedback
- Smooth transitions and hover effects

### Backend Implementation

**Seed Data (seedDevices.js):**

- 3 pre-configured devices with realistic parameters
- Device specifications and operational ranges
- Initial parameters matching device types

**Seed Utility (seedDatabase.js):**

- Checks for existing devices before seeding
- Prevents duplicate data on repeated startups
- Logs seeded devices to console
- Called automatically on server startup

**Database Models:**

- Device schema supports all control parameters
- Frequency and power ranges per device
- Temperature and signal monitoring
- Configuration storage for device-specific settings

---

## Testing the Demo Devices

### Quick Test Steps

1. **Start the Backend:**

   ```bash
   cd backend
   npm install
   npm start
   ```

   You should see: `✓ Successfully seeded 3 demo devices`

2. **Start the Frontend:**

   ```bash
   cd frontend
   npm install
   npm start
   ```

3. **Login with Demo Credentials:**

   - Email: `demo@modutrack.com`
   - Password: `demo123`

4. **Navigate to Devices:**

   - Click "Devices" in the sidebar
   - You should see 3 demo devices listed

5. **Test Device Controls:**
   - Click on any device to see its detail page
   - Try toggling power on/off
   - Adjust frequency using slider or input field
   - Adjust power level using slider or input field
   - Click "Refresh Parameters" to see live data update

### Expected Behavior

- ✅ Power toggle should update device status
- ✅ Frequency adjustments should reflect in real-time parameters
- ✅ Power level adjustments should be visible in RF Power display
- ✅ Each device maintains independent control state
- ✅ All devices operate simultaneously with no interference

---

## Future Enhancements

Potential improvements for the demo devices:

1. **Advanced Monitoring:**

   - Historical data graphs
   - Alert thresholds for parameters
   - Performance analytics

2. **Automation:**

   - Scheduled frequency changes
   - Automatic failover logic
   - Load balancing between devices

3. **Multiple Device Coordination:**

   - Cross-device synchronization
   - Group control operations
   - Cascade failure protection

4. **Extended Modulation Support:**
   - Add more modulation modes
   - Adaptive coding and modulation (ACM)
   - Dynamic power allocation

---

## Troubleshooting

### Devices Not Appearing

1. Check MongoDB is running
2. Verify connection string in `.env`
3. Check server logs for seed messages
4. Restart backend server

### Control Commands Not Working

1. Ensure backend SNMP manager is running
2. Check network connectivity to device IPs
3. Verify API responses in browser console
4. Check backend logs for errors

### Frequency/Power Values Not Updating

1. Confirm Socket.IO connection is active
2. Check device status is "online"
3. Try clicking "Refresh Parameters"
4. Check browser network tab for API calls

---

## Technical Notes

- Demo devices simulate real SNMP-capable hardware
- No actual hardware required for testing
- Commands are processed through SNMP protocol layer
- Parameters are persisted to MongoDB
- Real-time updates via Socket.IO WebSocket connection
- All controls are independent per device
- Frontend state management ensures smooth UX
