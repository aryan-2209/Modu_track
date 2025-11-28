# Frontend Setup Guide

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
NODE_PATH=src/
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

## Installation

```bash
npm install
```

## Running the Development Server

```bash
npm start
```

Application will open at `http://localhost:3000`

## Building for Production

```bash
npm run build
```

Creates optimized build in `build/` directory.

## Project Structure

### Components

- `Navbar` - Top navigation bar with user info
- `Sidebar` - Side navigation menu

### Pages

- `Login` - Authentication page (register/login)
- `Dashboard` - Main dashboard with device overview
- `Devices` - Device management page
- `DeviceDetail` - Individual device monitoring and control
- `Logs` - View device operation logs
- `Settings` - System configuration

### Services

- `apiService.js` - Centralized API calls using Axios

### Context

- `AuthContext` - User authentication state
- `SocketContext` - Socket.IO connection state

### Styles

- Global styles in `index.css`
- Component-specific CSS files

## Key Features

### Real-Time Updates

```javascript
import { useSocket } from "../context/SocketContext";

function Component() {
  const socket = useSocket();

  useEffect(() => {
    socket.emit("monitor_device", deviceId);
    socket.on("device_update", (data) => {
      // Handle real-time updates
    });
  }, [socket]);
}
```

### API Calls

```javascript
import { deviceService } from "../services/apiService";

// Get all devices
deviceService.getAll().then((response) => {
  console.log(response.data);
});

// Create device
deviceService
  .create({
    name: "Device",
    type: "DVB-Modulator",
    ipAddress: "192.168.1.1",
  })
  .then((response) => {
    console.log("Device created");
  });

// Execute command
deviceService.execute(deviceId, "reboot", {}).then((response) => {
  console.log("Command executed");
});
```

## Authentication Flow

1. User registers/logs in on Login page
2. Backend returns JWT token and user data
3. Token stored in localStorage
4. Token added to all API requests automatically
5. Socket.IO connection established with token

## Styling System

The app uses a custom dark theme with:

- Primary color: `#3b82f6` (Blue)
- Background: `#0f172a` (Deep Navy)
- Text: `#e2e8f0` (Light Slate)
- Accent colors for status (green=online, red=offline)

### Using the Theme

```css
background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
color: #e2e8f0;
border: 1px solid #334155;
```

## Component Examples

### Creating a new page

```javascript
import React, { useState, useEffect } from "react";
import { deviceService } from "../services/apiService";
import "./style.css";

function MyPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await deviceService.getAll();
      setData(response.data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return <div className="my-page">{/* Content */}</div>;
}

export default MyPage;
```

### Adding Socket.IO events

```javascript
import { useSocket } from "../context/SocketContext";

function Component() {
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    // Listen to events
    socket.on("device_update", handleUpdate);
    socket.on("chatbot_response", handleResponse);

    // Emit events
    socket.emit("monitor_device", "device123");
    socket.emit("chatbot_query", "What is the temperature?");

    // Cleanup
    return () => {
      socket.off("device_update");
      socket.off("chatbot_response");
    };
  }, [socket]);
}
```

## Routing

Routes are defined in `App.js`:

```
/                 - Dashboard
/devices          - Device list
/devices/:id      - Device details
/logs             - Operation logs
/settings         - System settings
```

## Error Handling

The app includes global error handling:

```javascript
try {
  const response = await deviceService.getAll();
} catch (error) {
  const message = error.response?.data?.error || "An error occurred";
  console.error(message);
}
```

## Performance Optimization

1. **Lazy Loading** - Routes loaded on demand
2. **Memoization** - Prevent unnecessary re-renders
3. **Debouncing** - Throttle rapid API calls
4. **Caching** - Store frequently accessed data

## Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### API Connection Error

```
Error: Cannot find module or request failed
```

**Solution:**

- Check REACT_APP_API_URL in .env
- Ensure backend server is running on port 5000

### Socket.IO Connection Issues

```
WebSocket connection to '...' failed
```

**Solution:**

- Check REACT_APP_SOCKET_URL in .env
- Verify backend CORS settings
- Check firewall/proxy settings

### Login Not Working

**Solution:**

- Use demo credentials: demo@modutrack.com / demo123
- Or create new account on registration page
- Check browser console for errors

### Build Size Too Large

**Solution:**

```bash
npm run build -- --profile
# Analyze with tools like 'source-map-explorer'
```

## Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm run build
netlify deploy --prod --dir=build
```

### Docker

```dockerfile
FROM node:16-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:16-alpine
RUN npm install -g serve
COPY --from=build /app/build /app/build
EXPOSE 3000
CMD ["serve", "-s", "build", "-l", "3000"]
```

Build and run:

```bash
docker build -t modutrack-frontend .
docker run -p 3000:3000 modutrack-frontend
```

## Advanced Configuration

### Proxy Configuration (for API)

In `package.json`:

```json
{
  "proxy": "http://localhost:5000"
}
```

### Custom Webpack Config

Use `react-app-rewired` for advanced configurations without ejecting.

## Performance Metrics

Monitor performance:

```javascript
import { measurePerformance } from "web-vitals";

// Measure Core Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from "web-vitals";

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```
