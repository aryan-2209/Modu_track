# ModuTrack Project Structure

ModuTrack/
│
├── README.md # Main project documentation
├── SETUP_GUIDE.md # Quick setup instructions
├── setup.sh # Setup script (Linux/Mac)
├── setup.ps1 # Setup script (Windows)
│
├── backend/ # Node.js + Express backend
│ │
│ ├── config/ # Configuration files
│ │ └── database.js # Database connection config
│ │
│ ├── models/ # MongoDB Mongoose schemas
│ │ ├── Device.js # Device model
│ │ ├── User.js # User model with auth
│ │ └── Log.js # Operation logs model
│ │
│ ├── routes/ # API route handlers
│ │ ├── deviceRoutes.js # Device CRUD operations
│ │ ├── authRoutes.js # Authentication routes
│ │ └── logsRoutes.js # Logs retrieval routes
│ │
│ ├── controllers/ # Business logic (optional)
│ │
│ ├── middleware/ # Custom middleware
│ │ └── authMiddleware.js # JWT verification
│ │
│ ├── utils/ # Utility functions
│ │ ├── snmpManager.js # SNMP protocol handler
│ │ └── chatbotManager.js # AI chatbot engine
│ │
│ ├── server.js # Main server entry point
│ ├── package.json # Backend dependencies
│ ├── .env.example # Environment template
│ ├── .gitignore # Git ignore rules
│ └── README.md # Backend documentation
│
├── frontend/ # React.js frontend
│ │
│ ├── public/ # Static files
│ │ └── index.html # HTML entry point
│ │
│ ├── src/
│ │
│ │ ├── components/ # Reusable React components
│ │ │ ├── Navbar.js # Top navigation bar
│ │ │ └── Sidebar.js # Side navigation menu
│ │ │
│ │ ├── pages/ # Page components
│ │ │ ├── Login.js # Authentication page
│ │ │ ├── Dashboard.js # Main dashboard
│ │ │ ├── Devices.js # Device list & management
│ │ │ ├── DeviceDetail.js # Individual device control
│ │ │ ├── Logs.js # Operation logs viewer
│ │ │ └── Settings.js # System settings
│ │ │
│ │ ├── services/ # API service layer
│ │ │ └── apiService.js # Axios API calls
│ │ │
│ │ ├── context/ # React Context API
│ │ │ ├── AuthContext.js # Authentication state
│ │ │ └── SocketContext.js # Socket.IO state
│ │ │
│ │ ├── styles/ # Component CSS files
│ │ │ ├── navbar.css
│ │ │ ├── sidebar.css
│ │ │ ├── auth.css
│ │ │ ├── dashboard.css
│ │ │ ├── devices.css
│ │ │ ├── device-detail.css
│ │ │ ├── logs.css
│ │ │ └── settings.css
│ │ │
│ │ ├── App.js # Main app component
│ │ ├── App.css # App styling
│ │ ├── index.js # React DOM render
│ │ └── index.css # Global styles
│ │
│ ├── package.json # Frontend dependencies
│ ├── .env.example # Environment template
│ ├── .gitignore # Git ignore rules
│ └── README.md # Frontend documentation
│
└── .gitignore # Project-level git ignore

═══════════════════════════════════════════════════════════════

Key Features by Location:

BACKEND:

- ✓ RESTful API with Express.js
- ✓ MongoDB database models
- ✓ SNMP device management
- ✓ Real-time Socket.IO events
- ✓ JWT authentication
- ✓ AI Chatbot assistant
- ✓ Operation logging
- ✓ Error handling middleware

FRONTEND:

- ✓ React component-based UI
- ✓ Real-time device monitoring
- ✓ User authentication pages
- ✓ Device management dashboard
- ✓ Operation logs viewer
- ✓ System settings panel
- ✓ Responsive dark theme
- ✓ Socket.IO real-time updates

═══════════════════════════════════════════════════════════════

Technology Stack:

BACKEND:

- Node.js 14+
- Express.js 4.x
- MongoDB 4.x
- Socket.IO 4.x
- JWT (jsonwebtoken)
- bcryptjs
- Mongoose ODM

FRONTEND:

- React 18
- React Router v6
- Axios
- Socket.IO Client
- Chart.js
- React Icons
- CSS3

═══════════════════════════════════════════════════════════════

Database Collections:

users
├─ \_id: ObjectId
├─ username: String (unique)
├─ email: String (unique)
├─ password: String (hashed)
├─ role: Enum (admin, operator, viewer)
├─ permissions: Object
├─ createdAt: Date
└─ updatedAt: Date

devices
├─ \_id: ObjectId
├─ name: String
├─ type: Enum (DVB-Modulator, DVB-Demodulator, Radyne-Modem)
├─ ipAddress: String
├─ port: Number
├─ status: Enum (online, offline, error)
├─ parameters: Object
├─ configuration: Object
├─ createdAt: Date
└─ updatedAt: Date

logs
├─ \_id: ObjectId
├─ deviceId: ObjectId (ref Device)
├─ deviceName: String
├─ action: Enum (read, write, configure, reboot, etc)
├─ command: String
├─ parameters: Mixed
├─ response: Mixed
├─ status: Enum (success, failed, pending)
├─ userId: ObjectId (ref User)
├─ timestamp: Date
├─ executionTime: Number
├─ source: Enum (manual, automated, chatbot)
└─ error: String

═══════════════════════════════════════════════════════════════

API Routes:

Authentication:
POST /api/auth/login
POST /api/auth/register
GET /api/auth/profile/:userId

Devices:
GET /api/devices
POST /api/devices
GET /api/devices/:id
PUT /api/devices/:id
DELETE /api/devices/:id
POST /api/devices/:id/execute
GET /api/devices/:id/status
POST /api/devices/:id/configure

Logs:
GET /api/logs
GET /api/logs/device/:deviceId
GET /api/logs/stats/summary
DELETE /api/logs/cleanup

═══════════════════════════════════════════════════════════════

Socket.IO Events:

CLIENT -> SERVER:

- monitor_device: Start monitoring a device
- chatbot_query: Send chatbot question
- execute_command: Execute SNMP command

SERVER -> CLIENT:

- connection_established: Initial connection
- device_update: Live parameter updates
- device_created: New device added
- device_updated: Device configuration changed
- device_deleted: Device removed
- device_configured: Settings applied
- chatbot_response: Chatbot reply
- command_result: Command execution result
- command_error: Command execution error

═══════════════════════════════════════════════════════════════
