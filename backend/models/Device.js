const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['DVB-Modulator', 'DVB-Demodulator', 'Radyne-Modem'],
    required: true
  },
  ipAddress: {
    type: String,
    required: true,
    unique: true,
    match: /^(\d{1,3}\.){3}\d{1,3}$/
  },
  port: {
    type: Number,
    default: 161
  },
  snmpCommunity: {
    type: String,
    default: 'public'
  },
  status: {
    type: String,
    enum: ['online', 'offline', 'error'],
    default: 'offline'
  },
  parameters: {
    rfPower: { type: Number, default: 0 },
    frequency: { type: Number, default: 0 },
    temperature: { type: Number, default: 0 },
    signalStrength: { type: Number, default: 0 },
    inputLevel: { type: Number, default: 0 },
    outputLevel: { type: Number, default: 0 },
    errorRate: { type: Number, default: 0 }
  },
  configuration: {
    autoMonitoring: { type: Boolean, default: true },
    monitoringInterval: { type: Number, default: 5000 },
    alertThreshold: { type: Number, default: 80 }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Device', deviceSchema);
