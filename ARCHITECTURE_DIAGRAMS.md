# 📊 ModuTrack Demo Devices - Architecture & Flow Diagrams

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Web Browser                                  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    React Frontend                             │  │
│  │                  (localhost:3000)                             │  │
│  │                                                               │  │
│  │  ┌──────────────────────────────────────────────────────┐   │  │
│  │  │            DeviceDetail.js Component                 │   │  │
│  │  │                                                       │   │  │
│  │  │  Power Control    │ Frequency Slider │ Power Slider  │   │  │
│  │  │  ⚡ ON / OFF     │ 📶 GHz           │ 🔊 0-100%     │   │  │
│  │  └──────────────────────────────────────────────────────┘   │  │
│  │          ↓                      ↓                      ↓      │  │
│  │    executeCommand('power_off')  |  set_frequency()  |       │  │
│  │                                                               │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                ↓                                      ↑             │
│           Axios HTTP                            Socket.IO          │
│           API Calls                          Real-time Updates    │
└─────────────────────────────────────────────────────────────────────┘
                    ↓                                  ↑
              ┌─────────────────────────────────────────┐
              │                                         │
              ↓                                         ↑
    ┌──────────────────────────────────────────────────────────┐
    │          Node.js Backend Server                          │
    │           (localhost:5000)                               │
    │                                                          │
    │  ┌─────────────────────────────────────────────────┐    │
    │  │          Express.js Route Handler              │    │
    │  │  POST /api/devices/:id/execute                 │    │
    │  │    • Validate request                           │    │
    │  │    • Extract command & parameters              │    │
    │  └─────────────────────────────────────────────────┘    │
    │                    ↓                                     │
    │  ┌─────────────────────────────────────────────────┐    │
    │  │         SNMP Manager Module                     │    │
    │  │  • Process power_on/power_off                   │    │
    │  │  • Handle set_frequency commands                │    │
    │  │  • Execute set_power operations                 │    │
    │  └─────────────────────────────────────────────────┘    │
    │                    ↓                                     │
    │  ┌─────────────────────────────────────────────────┐    │
    │  │       Database Update Layer                     │    │
    │  │  Update device parameters in MongoDB           │    │
    │  └─────────────────────────────────────────────────┘    │
    │                    ↓                                     │
    │  ┌─────────────────────────────────────────────────┐    │
    │  │       Socket.IO Broadcast                       │    │
    │  │  Emit 'device_update' to all connected clients  │    │
    │  └─────────────────────────────────────────────────┘    │
    │                    ↓                                     │
    └──────────────────────────────────────────────────────────┘
                       ↓
    ┌──────────────────────────────────────────────────────────┐
    │          MongoDB Database                                │
    │          (localhost:27017)                               │
    │                                                          │
    │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
    │  │ Modulator-01 │  │Demodulator-01│  │ Radyne-01    │  │
    │  │              │  │              │  │              │  │
    │  │ freq:11.5    │  │ freq:12.0    │  │ freq:11.75   │  │
    │  │ power:50%    │  │ power:45%    │  │ power:60%    │  │
    │  │ status:ON    │  │ status:ON    │  │ status:ON    │  │
    │  └──────────────┘  └──────────────┘  └──────────────┘  │
    │                                                          │
    └──────────────────────────────────────────────────────────┘
```

---

## User Control Flow - Power Toggle

```
┌─────────────────────────────────────────────────────────────┐
│                     User Interaction                        │
│                                                             │
│         Click ⚡ Power ON Button                           │
└──────────────────────────┬──────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              Frontend React Component                       │
│                                                             │
│    handlePowerToggle() called                              │
│    setIsPowerOn(!isPowerOn)  // true -> false              │
└──────────────────────────┬──────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│           Execute API Command                              │
│                                                             │
│    POST /api/devices/[deviceId]/execute                    │
│    {                                                        │
│      "command": "power_off",                               │
│      "parameters": {}                                      │
│    }                                                        │
└──────────────────────────┬──────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│            Backend Processing                              │
│                                                             │
│    1. Validate device exists                               │
│    2. Verify user has permission                           │
│    3. Execute SNMP command                                 │
│    4. Update device in MongoDB                             │
└──────────────────────────┬──────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│         Real-time Update via Socket.IO                      │
│                                                             │
│    socket.emit('device_update', {                          │
│      "deviceId": "...",                                    │
│      "parameters": {                                       │
│        "power": false,                                     │
│        "timestamp": "2024-01-15T10:30:00Z"                 │
│      }                                                     │
│    })                                                      │
└──────────────────────────┬──────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│          Frontend UI Update                                │
│                                                             │
│    Button changes: Green ⚡ -> Red ⏻                       │
│    Status text updates: "ON" -> "OFF"                       │
│    Display refreshes immediately                           │
└─────────────────────────────────────────────────────────────┘
```

---

## Frequency Adjustment Flow

```
┌────────────────────────────────────────────────────────────────┐
│  User Interaction                                              │
│                                                                │
│  [Slider ●────────────] → Drag to 11.8 GHz                    │
│  [Input ●] → Type 11.8                                        │
└─────────────────────────┬──────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────────┐
│  Frontend State Update                                         │
│                                                                │
│  setFrequency(11.8)                                           │
│  Display: "Current: 11.80 GHz"                                │
└─────────────────────────┬──────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────────┐
│  Validation                                                    │
│                                                                │
│  ✓ Value in range? (10.7 - 12.75)                            │
│  ✓ Type correct? (number)                                    │
│  ✓ Difference from current? (detect change)                  │
└─────────────────────────┬──────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────────┐
│  Execute Command                                               │
│                                                                │
│  POST /api/devices/[id]/execute                               │
│  {                                                             │
│    "command": "set_frequency",                                │
│    "parameters": {                                            │
│      "frequency": 11.8                                        │
│    }                                                           │
│  }                                                             │
└─────────────────────────┬──────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────────┐
│  Backend SNMP Manager                                          │
│                                                                │
│  1. Connect to device at 192.168.1.x:161                      │
│  2. Send frequency change command                             │
│  3. Verify command execution                                  │
│  4. Update MongoDB: frequency = 11.8                          │
└─────────────────────────┬──────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────────┐
│  Socket.IO Broadcast                                           │
│                                                                │
│  Emit 'device_update' with new frequency                      │
└─────────────────────────┬──────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────────┐
│  Frontend Real-time Display Update                             │
│                                                                │
│  Live Parameters Section Updates:                             │
│  Frequency: 11.8 GHz  ← Updated immediately!                  │
└────────────────────────────────────────────────────────────────┘
```

---

## Device State Management Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│              DeviceDetail Component State                         │
│                                                                  │
│  ┌─────────────────────────┐                                    │
│  │ device                  │  ← From API (never changes)         │
│  │ {                       │                                    │
│  │   name: "Modulator-01"  │                                    │
│  │   type: "Modulator"     │                                    │
│  │   ipAddress: "..."      │                                    │
│  │ }                       │                                    │
│  └─────────────────────────┘                                    │
│                                                                  │
│  ┌─────────────────────────┐  ┌──────────────────────────────┐  │
│  │ isPowerOn (boolean)     │  │ frequency (number)            │  │
│  │ Initial: true           │  │ Initial: 11.5                │  │
│  │ Updated by: button      │  │ Updated by: slider/input     │  │
│  │ Display: Status text    │  │ Display: Live parameter      │  │
│  │          Button color   │  │          Slider position     │  │
│  └─────────────────────────┘  └──────────────────────────────┘  │
│                                                                  │
│  ┌─────────────────────────┐  ┌──────────────────────────────┐  │
│  │ powerValue (number)     │  │ executing (boolean)           │  │
│  │ Initial: 50             │  │ Initial: false               │  │
│  │ Updated by: slider/inp  │  │ Used for: Disable controls   │  │
│  │ Display: Live parameter │  │          during execution    │  │
│  │          Slider         │  └──────────────────────────────┘  │
│  └─────────────────────────┘                                    │
│                                                                  │
│  ┌─────────────────────────┐  ┌──────────────────────────────┐  │
│  │ liveData (object)       │  │ loading (boolean)             │  │
│  │ From Socket.IO updates  │  │ Initial: true                │  │
│  │ Real-time parameters    │  │ Shows while fetching device  │  │
│  └─────────────────────────┘  └──────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

Note: Each device instance has independent state!
```

---

## 3 Devices Running Independently

```
┌─────────────────────────────────────────────────────────────────┐
│              Device 1: Modulator-01                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ isPowerOn: true                                          │   │
│  │ frequency: 11.0 GHz   ← User set this                    │   │
│  │ powerValue: 70%       ← User set this                    │   │
│  │ Status: ✓ Independent                                    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              Device 2: Demodulator-01                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ isPowerOn: true                                          │   │
│  │ frequency: 12.0 GHz   ← Different from Device 1!        │   │
│  │ powerValue: 45%       ← Different from Device 1!        │   │
│  │ Status: ✓ Independent                                    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              Device 3: Radyne-Modem-01                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ isPowerOn: false      ← User turned this off!            │   │
│  │ frequency: 11.5 GHz   ← Different from Devices 1 & 2    │   │
│  │ powerValue: 80%       ← Highest power level             │   │
│  │ Status: ✓ Independent                                    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

IMPORTANT: All devices can have different settings simultaneously!
No state sharing between devices.
```

---

## Database Document Structure

```
MongoDB Collections > Devices

Document 1: Modulator-01
{
  "_id": ObjectId("..."),
  "name": "Modulator-01",
  "type": "Modulator",
  "status": "online",
  "ipAddress": "192.168.1.10",
  "port": 161,
  "snmpVersion": "v2c",
  "snmpCommunity": "public",
  "description": "DVB-Modulator for satellite uplink transmission",

  "parameters": {
    "frequency": 11.0,           ← User set to 11.0
    "rfPower": 70,               ← User set to 70%
    "temperature": 35.2,
    "signalStrength": -75,
    "inputLevel": -20,
    "outputLevel": 35,
    "modulation": "QPSK",
    "dataRate": 45,
    "symbolRate": 27500
  },

  "config": {
    "frequencyRange": { "min": 10.7, "max": 12.75 },
    "powerRange": { "min": 0, "max": 100 },
    "modulationModes": ["QPSK", "8PSK", "16APSK"],
    "autoRestartOnFailure": true,
    "temperatureLimit": 70
  },

  "lastStatusCheck": ISODate("2024-01-15T10:30:00Z"),
  "createdAt": ISODate("2024-01-15T09:00:00Z"),
  "updatedAt": ISODate("2024-01-15T10:30:00Z")
}

Document 2: Demodulator-01
{
  ... similar structure ...
  "parameters": {
    "frequency": 12.0,           ← Different value
    "rfPower": 45,               ← Different value
    ... rest ...
  }
}

Document 3: Radyne-Modem-01
{
  ... similar structure ...
  "parameters": {
    "frequency": 11.5,           ← Different value
    "rfPower": 80,               ← Different value
    ... rest ...
  }
}
```

---

## React Component Hierarchy

```
App.js (Root)
│
├─→ AuthContext Provider
│
├─→ SocketContext Provider
│
└─→ Router
    │
    ├─→ Login Page
    │
    ├─→ Dashboard Page
    │
    ├─→ Devices Page (List view)
    │   │
    │   └─→ Device List
    │       ├─ Device Card 1
    │       ├─ Device Card 2
    │       └─ Device Card 3
    │
    └─→ DeviceDetail Page (Detail view)
        │
        ├─→ Device Information Section
        │   └─ Device Description
        │   └─ Device Specifications
        │
        ├─→ Live Parameters Section
        │   ├─ RF Power Display
        │   ├─ Frequency Display
        │   ├─ Temperature Display
        │   ├─ Signal Strength Display
        │   ├─ Input Level Display
        │   └─ Output Level Display
        │
        ├─→ Device Controls Section
        │   ├─ Power Management
        │   │  └─ Toggle Button ⚡
        │   │
        │   ├─ Frequency Adjustment
        │   │  ├─ Slider Control
        │   │  └─ Input Control
        │   │
        │   └─ RF Power Level
        │      ├─ Slider Control
        │      └─ Input Control
        │
        └─→ Additional Actions Section
            ├─ Get Status Button
            ├─ Refresh Parameters Button
            └─ Reboot Device Button
```

---

## Control Update Timeline

```
Timeline: User adjusts frequency slider on Modulator-01

T+0ms    │ User drags slider to 11.2 GHz
         ↓
T+50ms   │ onChange event fires
         ├─→ setFrequency(11.2)
         ├─→ Display updates to "11.20 GHz"
         ↓
T+100ms  │ handleFrequencyChange() calls executeCommand()
         ├─→ Axios POST request sent
         ├─→ Request: /api/devices/[id]/execute
         ├─→ Command: set_frequency, param: 11.2
         ↓
T+150ms  │ Backend receives request
         ├─→ Validates frequency in range
         ├─→ SNMP Manager processes command
         ├─→ Updates MongoDB document
         ↓
T+200ms  │ Socket.IO broadcasts update
         ├─→ All clients receive device_update event
         ├─→ Other devices unaffected
         ↓
T+250ms  │ Frontend receives Socket.IO event
         ├─→ setLiveData() updates
         ├─→ Live Parameters section refreshes
         ├─→ Frequency display shows "11.2 GHz"
         ↓
T+300ms  │ UI fully updated
         └─→ User sees results on screen
```

---

## Error Handling Flow

```
Error Scenario: User tries frequency outside range

User Input
  ↓
Validation Check
  │
  ├─→ Value 15.0 GHz (max is 12.75)
  │   ↓
  ├─→ Browser input validation
  │   (HTML5 max attribute prevents this)
  │   ↓
  ├─→ Show warning: "Out of range"
  │   (Optional: manual validation)
  │   ↓
  └─→ Do NOT send to backend
      (Prevent unnecessary API calls)

Alternative Path: Backend validation catches error

Send Request
  ↓
Backend Receives
  ├─→ Validate again
  ├─→ 15.0 > 12.75? YES → ERROR
  ↓
Return Error Response
  ├─→ {success: false, error: "Invalid frequency range"}
  ↓
Frontend Catches Error
  ├─→ Display alert to user
  ├─→ "Error: Invalid frequency range"
  ├─→ Revert to previous value
  ↓
User Tries Again
  └─→ Now with correct value
```

---

**This architecture ensures:**

- ✅ Independent device control
- ✅ Real-time synchronization
- ✅ Robust error handling
- ✅ Scalable design
- ✅ User-friendly experience
