# Backend Setup Guide

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/modutrack
# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/modutrack?retryWrites=true&w=majority

# Authentication
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# SNMP Configuration
SNMP_VERSION=2c
SNMP_COMMUNITY=public
SNMP_TIMEOUT=5000

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

## Installation

```bash
npm install
```

## Running the Server

### Development (with auto-reload)

```bash
npm run dev
```

### Production

```bash
npm start
```

The server will start on `http://localhost:5000`

## API Routes

### Health Check

```
GET /api/health
```

### Device Management

All routes require authentication with JWT token in Authorization header:

```
Authorization: Bearer <token>
```

- `GET /api/devices` - List all devices
- `POST /api/devices` - Create new device
- `GET /api/devices/:id` - Get device details
- `PUT /api/devices/:id` - Update device
- `DELETE /api/devices/:id` - Delete device
- `POST /api/devices/:id/execute` - Execute SNMP command
- `GET /api/devices/:id/status` - Get device status
- `POST /api/devices/:id/configure` - Configure device

### Example Device Creation

```bash
curl -X POST http://localhost:5000/api/devices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "Modulator-01",
    "type": "DVB-Modulator",
    "ipAddress": "192.168.1.100",
    "port": 161,
    "snmpCommunity": "public"
  }'
```

### Device Execution Example

```bash
curl -X POST http://localhost:5000/api/devices/{deviceId}/execute \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "command": "set_frequency",
    "parameters": {
      "frequency": 12.5
    }
  }'
```

## Database Models

### Device

```javascript
{
  name: String,
  type: Enum['DVB-Modulator', 'DVB-Demodulator', 'Radyne-Modem'],
  ipAddress: String,
  port: Number,
  snmpCommunity: String,
  status: Enum['online', 'offline', 'error'],
  parameters: {
    rfPower: Number,
    frequency: Number,
    temperature: Number,
    signalStrength: Number,
    inputLevel: Number,
    outputLevel: Number,
    errorRate: Number
  },
  configuration: {
    autoMonitoring: Boolean,
    monitoringInterval: Number,
    alertThreshold: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Log

```javascript
{
  deviceId: ObjectId,
  deviceName: String,
  action: Enum['read', 'write', 'configure', 'reboot', 'status_check', 'error'],
  command: String,
  parameters: Mixed,
  response: Mixed,
  status: Enum['success', 'failed', 'pending'],
  error: String,
  userId: ObjectId,
  timestamp: Date,
  executionTime: Number,
  source: Enum['manual', 'automated', 'chatbot']
}
```

### User

```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  role: Enum['admin', 'operator', 'viewer'],
  permissions: {
    canRead: Boolean,
    canWrite: Boolean,
    canConfigure: Boolean,
    canReboot: Boolean
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Socket.IO Events

Server emits:

- `connection_established` - When client connects
- `device_update` - Live device parameter updates
- `device_created` - New device added
- `device_updated` - Device configuration changed
- `device_deleted` - Device removed
- `device_configured` - Device settings applied
- `chatbot_response` - Response to chatbot query
- `command_result` - Result of executed command

Client can listen to:

```javascript
socket.on("device_update", (data) => {
  console.log("Device parameters:", data.parameters);
});

socket.on("chatbot_response", (response) => {
  console.log("Chatbot says:", response.response);
});
```

## SNMP Commands

Supported commands:

- `get_status` - Get device status
- `get_parameters` - Retrieve all parameters
- `set_frequency` - Set frequency value
- `set_power` - Set RF power
- `reboot` - Restart device
- `configure` - Apply configuration

## Troubleshooting

### MongoDB Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:** Start MongoDB server or update MONGODB_URI

### JWT Token Error

```
Error: invalid token
```

**Solution:** Ensure token is valid and not expired. Re-login if needed.

### SNMP Timeout

```
Error: SNMP request timeout
```

**Solution:** Check device IP address and SNMP settings

## Performance Tips

1. Use indexes on frequently queried fields
2. Implement pagination for large datasets
3. Use database caching for repetitive queries
4. Monitor Socket.IO connections
5. Use gzip compression for responses
