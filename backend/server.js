require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const deviceRoutes = require('./routes/deviceRoutes');
const logsRoutes = require('./routes/logsRoutes');
const authRoutes = require('./routes/authRoutes');
const SNMPManager = require('./utils/snmpManager');
const ChatbotManager = require('./utils/chatbotManager');
const Log = require('./models/Log');
const seedDatabase = require('./utils/seedDatabase');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/modutrack', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✓ MongoDB connected');
  // Seed database with demo devices on startup
  await seedDatabase();
})
.catch(err => console.error('MongoDB connection error:', err));

// Initialize managers
const snmpManager = new SNMPManager(io);
const chatbotManager = new ChatbotManager();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes(io, snmpManager));
app.use('/api/logs', logsRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Chatbot HTTP endpoint (optional) - accepts { query: string }
app.post('/api/chatbot', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'Missing query' });
    const result = await chatbotManager.processQuery(query);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dev-only: seed a sample temperature log (for testing chatbot historical lookup)
app.post('/api/chatbot/seed-log', async (req, res) => {
  try {
    const { deviceName, temperature, date } = req.body;
    if (!deviceName) return res.status(400).json({ error: 'deviceName is required' });

    const timestamp = date ? new Date(date) : new Date();

    const log = new Log({
      deviceId: null,
      deviceName,
      action: 'status_check',
      command: 'get_parameters',
      parameters: {},
      response: { temperature: temperature !== undefined ? temperature : 23 },
      status: 'success',
      timestamp,
      executionTime: 50,
      source: 'chatbot'
    });

    await log.save();
    res.json({ success: true, log });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Socket.IO Connection Handler
io.on('connection', (socket) => {
  console.log(`✓ New client connected: ${socket.id}`);
  
  // Send initial data to client
  socket.emit('connection_established', { message: 'Connected to ModuTrack server' });
  
  // Handle device monitoring requests
  socket.on('monitor_device', (deviceId) => {
    console.log(`Monitoring device: ${deviceId}`);
    snmpManager.startMonitoring(deviceId, socket);
  });

  // Handle chatbot queries
  socket.on('chatbot_query', async (query) => {
    try {
      const response = await chatbotManager.processQuery(query);
      socket.emit('chatbot_response', response);
    } catch (error) {
      socket.emit('chatbot_error', { error: error.message });
    }
  });

  // Handle device command execution
  socket.on('execute_command', async (data) => {
    const { deviceId, command, parameters } = data;
    try {
      const result = await snmpManager.executeCommand(deviceId, command, parameters);
      socket.emit('command_result', { success: true, result });
    } catch (error) {
      socket.emit('command_error', { success: false, error: error.message });
    }
  });

  socket.on('disconnect', () => {
    console.log(`✓ Client disconnected: ${socket.id}`);
    snmpManager.stopMonitoring(socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║       ModuTrack Backend Server          ║
║     Satellite Hardware Control Panel    ║
╚══════════════════════════════════════════╝
Server running on port ${PORT}
Environment: ${process.env.NODE_ENV || 'development'}
  `);
});

module.exports = { app, io, snmpManager, chatbotManager };
