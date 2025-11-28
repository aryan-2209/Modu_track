const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  deviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true
  },
  deviceName: {
    type: String,
    required: true
  },
  action: {
    type: String,
    enum: ['read', 'write', 'configure', 'reboot', 'status_check', 'error', 'power_on', 'power_off', 'set_frequency', 'set_power'],
    required: true
  },
  command: String,
  parameters: mongoose.Schema.Types.Mixed,
  response: mongoose.Schema.Types.Mixed,
  status: {
    type: String,
    enum: ['success', 'failed', 'pending'],
    default: 'pending'
  },
  error: String,
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  executionTime: Number,
  source: {
    type: String,
    enum: ['manual', 'automated', 'chatbot'],
    default: 'manual'
  }
});

logSchema.index({ deviceId: 1, timestamp: -1 });
logSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('Log', logSchema);
