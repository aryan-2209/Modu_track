# ModuTrack - Usage Examples

## 📖 Complete Usage Examples

This guide provides code examples for using the ModuTrack API and Socket.IO events.

---

## Backend Examples

### 1. Starting the Backend Server

```javascript
// server.js - Main entry point
const { app, io, snmpManager, chatbotManager } = require("./server");

// The server automatically:
// ✓ Connects to MongoDB
// ✓ Initializes Socket.IO
// ✓ Sets up all routes
// ✓ Handles SNMP communication
```

### 2. Creating a Device via API

```bash
curl -X POST http://localhost:5000/api/devices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "name": "Primary Modulator",
    "type": "DVB-Modulator",
    "ipAddress": "192.168.1.100",
    "port": 161,
    "snmpCommunity": "public"
  }'
```

Response:

```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "name": "Primary Modulator",
  "type": "DVB-Modulator",
  "ipAddress": "192.168.1.100",
  "port": 161,
  "status": "offline",
  "parameters": {
    "rfPower": 0,
    "frequency": 0,
    "temperature": 0,
    "signalStrength": 0,
    "inputLevel": 0,
    "outputLevel": 0,
    "errorRate": 0
  },
  "createdAt": "2025-11-14T10:00:00.000Z"
}
```

### 3. Executing SNMP Commands

```bash
# Set frequency to 12.5 GHz
curl -X POST http://localhost:5000/api/devices/65a1b2c3d4e5f6g7h8i9j0k1/execute \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token..." \
  -d '{
    "command": "set_frequency",
    "parameters": {
      "frequency": 12.5
    }
  }'
```

```bash
# Set RF Power to 85%
curl -X POST http://localhost:5000/api/devices/65a1b2c3d4e5f6g7h8i9j0k1/execute \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token..." \
  -d '{
    "command": "set_power",
    "parameters": {
      "power": 85
    }
  }'
```

```bash
# Reboot device
curl -X POST http://localhost:5000/api/devices/65a1b2c3d4e5f6g7h8i9j0k1/execute \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token..." \
  -d '{
    "command": "reboot",
    "parameters": {}
  }'
```

### 4. User Registration & Login

```bash
# Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "engineer1",
    "email": "engineer1@modutrack.com",
    "password": "securePassword123",
    "role": "operator"
  }'

Response:
{
  "message": "User registered successfully",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "username": "engineer1",
    "email": "engineer1@modutrack.com",
    "role": "operator"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

```bash
# Login user
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "engineer1@modutrack.com",
    "password": "securePassword123"
  }'

Response:
{
  "message": "Login successful",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "username": "engineer1",
    "email": "engineer1@modutrack.com",
    "role": "operator"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 5. Retrieving Logs

```bash
# Get all logs
curl http://localhost:5000/api/logs \
  -H "Authorization: Bearer token..."

# Get logs with filters
curl "http://localhost:5000/api/logs?status=success&action=configure&limit=50" \
  -H "Authorization: Bearer token..."

# Get logs for specific device
curl http://localhost:5000/api/logs/device/65a1b2c3d4e5f6g7h8i9j0k1 \
  -H "Authorization: Bearer token..."

# Get statistics
curl http://localhost:5000/api/logs/stats/summary \
  -H "Authorization: Bearer token..."

Response:
{
  "totalLogs": 1250,
  "successfulLogs": 1225,
  "failedLogs": 25,
  "successRate": "98.00%",
  "averageExecutionTime": 42.5
}
```

---

## Frontend Examples

### 1. Device Service Usage

```javascript
import { deviceService } from "../services/apiService";

// Get all devices
async function loadDevices() {
  try {
    const response = await deviceService.getAll();
    console.log("Devices:", response.data);
  } catch (error) {
    console.error("Error:", error);
  }
}

// Create new device
async function addDevice() {
  try {
    const newDevice = {
      name: "Backup Modulator",
      type: "DVB-Modulator",
      ipAddress: "192.168.1.101",
      port: 161,
      snmpCommunity: "public",
    };
    const response = await deviceService.create(newDevice);
    console.log("Device created:", response.data);
  } catch (error) {
    console.error("Error:", error);
  }
}

// Execute SNMP command
async function controlDevice(deviceId) {
  try {
    const result = await deviceService.execute(deviceId, "set_frequency", {
      frequency: 12.5,
    });
    console.log("Command result:", result.data);
  } catch (error) {
    console.error("Error:", error);
  }
}
```

### 2. Real-Time Monitoring with Socket.IO

```javascript
import { useSocket } from "../context/SocketContext";
import { useEffect, useState } from "react";

function DeviceMonitor({ deviceId }) {
  const socket = useSocket();
  const [liveData, setLiveData] = useState(null);

  useEffect(() => {
    if (!socket) return;

    // Start monitoring
    socket.emit("monitor_device", deviceId);

    // Listen for updates
    socket.on("device_update", (data) => {
      if (data.deviceId === deviceId) {
        setLiveData(data.parameters);
        console.log("Live Parameters:", {
          rfPower: data.parameters.rfPower,
          temperature: data.parameters.temperature,
          frequency: data.parameters.frequency,
        });
      }
    });

    // Cleanup
    return () => {
      socket.off("device_update");
    };
  }, [socket, deviceId]);

  return (
    <div>
      {liveData ? (
        <>
          <p>RF Power: {liveData.rfPower.toFixed(2)}%</p>
          <p>Temperature: {liveData.temperature.toFixed(2)}°C</p>
          <p>Frequency: {liveData.frequency.toFixed(2)} GHz</p>
        </>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}

export default DeviceMonitor;
```

### 3. Chatbot Integration

```javascript
function ChatbotWidget() {
  const socket = useSocket();
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState(null);

  const sendQuery = () => {
    socket.emit("chatbot_query", query);
  };

  useEffect(() => {
    if (!socket) return;

    socket.on("chatbot_response", (data) => {
      setResponse(data);
      console.log(`Query: ${data.query}`);
      console.log(`Response: ${data.response}`);
      console.log(`Time: ${data.responseTime}ms`);
    });

    return () => {
      socket.off("chatbot_response");
    };
  }, [socket]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Ask about device..."
      />
      <button onClick={sendQuery}>Ask</button>
      {response && <p>{response.response}</p>}
    </div>
  );
}
```

### 4. Custom React Hook for Device Data

```javascript
// hooks/useDevice.js
import { useEffect, useState } from "react";
import { deviceService } from "../services/apiService";

function useDevice(deviceId) {
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDevice = async () => {
      try {
        const response = await deviceService.getById(deviceId);
        setDevice(response.data);
        setError(null);
      } catch (err) {
        setError(err.message);
        setDevice(null);
      } finally {
        setLoading(false);
      }
    };

    fetchDevice();
  }, [deviceId]);

  const updateDevice = async (data) => {
    try {
      const response = await deviceService.update(deviceId, data);
      setDevice(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const executeCommand = async (command, parameters) => {
    try {
      const response = await deviceService.execute(
        deviceId,
        command,
        parameters
      );
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return { device, loading, error, updateDevice, executeCommand };
}

// Usage:
function MyComponent() {
  const { device, loading, executeCommand } = useDevice("deviceId123");

  const handleReboot = async () => {
    await executeCommand("reboot", {});
  };

  return (
    <div>
      {loading ? "Loading..." : device?.name}
      <button onClick={handleReboot}>Reboot Device</button>
    </div>
  );
}
```

### 5. Advanced Filtering Component

```javascript
function LogsFilter() {
  const [filters, setFilters] = useState({
    deviceId: "",
    status: "success",
    action: "",
    limit: 50,
  });
  const [logs, setLogs] = useState([]);

  const applyFilters = async () => {
    try {
      const response = await logsService.getAll(filters);
      setLogs(response.data.logs);
    } catch (error) {
      console.error("Error fetching logs:", error);
    }
  };

  return (
    <div>
      <select
        value={filters.status}
        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
      >
        <option value="success">Successful</option>
        <option value="failed">Failed</option>
        <option value="">All</option>
      </select>

      <select
        value={filters.action}
        onChange={(e) => setFilters({ ...filters, action: e.target.value })}
      >
        <option value="read">Read</option>
        <option value="write">Write</option>
        <option value="configure">Configure</option>
        <option value="">All Actions</option>
      </select>

      <input
        type="number"
        value={filters.limit}
        onChange={(e) => setFilters({ ...filters, limit: e.target.value })}
        placeholder="Limit"
      />

      <button onClick={applyFilters}>Apply Filters</button>

      <table>
        <thead>
          <tr>
            <th>Device</th>
            <th>Action</th>
            <th>Status</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log._id}>
              <td>{log.deviceName}</td>
              <td>{log.action}</td>
              <td>{log.status}</td>
              <td>{new Date(log.timestamp).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### 6. Dashboard Statistics Widget

```javascript
function StatsWidget() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await logsService.getStats();
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  if (!stats) return <div>Loading...</div>;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total Operations</h3>
        <p>{stats.totalLogs}</p>
      </div>

      <div className="stat-card">
        <h3>Success Rate</h3>
        <p>{stats.successRate}</p>
      </div>

      <div className="stat-card">
        <h3>Avg Execution Time</h3>
        <p>{stats.averageExecutionTime.toFixed(2)}ms</p>
      </div>

      <div className="stat-card">
        <h3>Failed Operations</h3>
        <p>{stats.failedLogs}</p>
      </div>
    </div>
  );
}
```

---

## Common Workflows

### Workflow 1: Add Device and Monitor

```javascript
// Step 1: Create device
const device = await deviceService.create({
  name: "New Modulator",
  type: "DVB-Modulator",
  ipAddress: "192.168.1.102",
  port: 161,
});

// Step 2: Get device ID
const deviceId = device.data._id;

// Step 3: Start monitoring
socket.emit("monitor_device", deviceId);

// Step 4: Listen for updates
socket.on("device_update", (data) => {
  if (data.deviceId === deviceId) {
    console.log("Real-time data:", data.parameters);
  }
});
```

### Workflow 2: Execute Command Sequence

```javascript
// Change frequency then set power then reboot
async function commandSequence(deviceId) {
  try {
    // 1. Set frequency
    const freq = await deviceService.execute(deviceId, "set_frequency", {
      frequency: 12.5,
    });
    console.log("Frequency set:", freq.data);

    // 2. Set power
    const power = await deviceService.execute(deviceId, "set_power", {
      power: 85,
    });
    console.log("Power set:", power.data);

    // 3. Get status
    const status = await deviceService.getStatus(deviceId);
    console.log("Device status:", status.data);
  } catch (error) {
    console.error("Error in sequence:", error);
  }
}
```

### Workflow 3: Query Chatbot & Get Logs

```javascript
async function getDeviceInsights(deviceId) {
  // Ask chatbot about temperature
  socket.emit("chatbot_query", "What is the normal temperature range?");

  socket.on("chatbot_response", (response) => {
    console.log("Chatbot:", response.response);
  });

  // Get device logs
  const logs = await logsService.getByDevice(deviceId, { limit: 100 });
  console.log("Recent operations:", logs.data.logs);
}
```

---

## Error Handling Examples

```javascript
// Proper error handling pattern
async function safeDeviceOperation(deviceId) {
  try {
    const result = await deviceService.execute(deviceId, "set_frequency", {
      frequency: 12.5,
    });
    console.log("Success:", result.data);
  } catch (error) {
    // Handle different error types
    if (error.response?.status === 404) {
      console.error("Device not found");
    } else if (error.response?.status === 401) {
      console.error("Unauthorized - Please login");
    } else if (error.response?.status === 500) {
      console.error("Server error");
    } else {
      console.error("Error:", error.message);
    }
  }
}
```

---

## Best Practices

1. **Always use try-catch** for async operations
2. **Cleanup Socket.IO listeners** to prevent memory leaks
3. **Store JWT token** in localStorage after login
4. **Use environment variables** for API URL and Socket URL
5. **Implement pagination** for large datasets
6. **Add loading states** for better UX
7. **Validate user input** before sending to API
8. **Handle real-time updates** gracefully
9. **Log errors** for debugging
10. **Use React hooks** for state management

---

**Last Updated:** November 2025
