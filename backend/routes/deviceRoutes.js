const express = require('express');
const router = express.Router();
const Device = require('../models/Device');
const Log = require('../models/Log');
const { validate } = require('express-validator');

module.exports = (io, snmpManager) => {
  // Get all devices
  router.get('/', async (req, res) => {
    try {
      const devices = await Device.find();
      res.json(devices);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get device by ID
  router.get('/:id', async (req, res) => {
    try {
      const device = await Device.findById(req.params.id);
      if (!device) {
        return res.status(404).json({ error: 'Device not found' });
      }
      res.json(device);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create new device
  router.post('/', async (req, res) => {
    try {
      const { name, type, ipAddress, port, snmpCommunity } = req.body;
      
      if (!name || !type || !ipAddress) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const device = new Device({
        name,
        type,
        ipAddress,
        port: port || 161,
        snmpCommunity: snmpCommunity || 'public'
      });

      await device.save();
      
      // Emit device creation event
      io.emit('device_created', device);
      
      res.status(201).json(device);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update device
  router.put('/:id', async (req, res) => {
    try {
      const device = await Device.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      
      if (!device) {
        return res.status(404).json({ error: 'Device not found' });
      }

      // Emit device update event
      io.emit('device_updated', device);
      
      res.json(device);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete device
  router.delete('/:id', async (req, res) => {
    try {
      const device = await Device.findByIdAndDelete(req.params.id);
      
      if (!device) {
        return res.status(404).json({ error: 'Device not found' });
      }

      // Emit device deletion event
      io.emit('device_deleted', device._id);
      
      res.json({ message: 'Device deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Execute SNMP command
  router.post('/:id/execute', async (req, res) => {
    try {
      const { command, parameters } = req.body;
      const device = await Device.findById(req.params.id);
      
      if (!device) {
        return res.status(404).json({ error: 'Device not found' });
      }

      const startTime = Date.now();
      const result = await snmpManager.executeCommand(device, command, parameters);
      const executionTime = Date.now() - startTime;

      // Log the command execution
      const log = new Log({
        deviceId: device._id,
        deviceName: device.name,
        action: command,
        command: command,
        parameters: parameters,
        response: result,
        status: 'success',
        executionTime,
        source: 'manual'
      });

      await log.save();

      res.json({ success: true, result, executionTime });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get device status
  router.get('/:id/status', async (req, res) => {
    try {
      const device = await Device.findById(req.params.id);
      
      if (!device) {
        return res.status(404).json({ error: 'Device not found' });
      }

      res.json({
        deviceId: device._id,
        name: device.name,
        status: device.status,
        parameters: device.parameters,
        lastUpdated: device.updatedAt
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Configure device
  router.post('/:id/configure', async (req, res) => {
    try {
      const { configuration } = req.body;
      const device = await Device.findById(req.params.id);
      
      if (!device) {
        return res.status(404).json({ error: 'Device not found' });
      }

      device.configuration = { ...device.configuration, ...configuration };
      await device.save();

      // Emit configuration change event
      io.emit('device_configured', device);

      res.json({ success: true, device });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};
