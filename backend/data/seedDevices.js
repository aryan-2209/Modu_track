// Seed data for demo devices
const seedDevices = [
  {
    name: 'Modulator-01',
    type: 'DVB-Modulator',
    status: 'online',
    ipAddress: '192.168.1.10',
    port: 161,
    snmpCommunity: 'public',
    parameters: {
      frequency: 11.5,
      rfPower: 50,
      temperature: 35.2,
      signalStrength: -75,
      inputLevel: -20,
      outputLevel: 35,
      errorRate: 0.001
    },
    configuration: {
      autoMonitoring: true,
      monitoringInterval: 5000,
      alertThreshold: 80
    },
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Demodulator-01',
    type: 'DVB-Demodulator',
    status: 'online',
    ipAddress: '192.168.1.11',
    port: 161,
    snmpCommunity: 'public',
    parameters: {
      frequency: 12.0,
      rfPower: 45,
      temperature: 32.5,
      signalStrength: -68,
      inputLevel: -15,
      outputLevel: 0,
      errorRate: 0.0005
    },
    configuration: {
      autoMonitoring: true,
      monitoringInterval: 5000,
      alertThreshold: 80
    },
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Radyne-Modem-01',
    type: 'Radyne-Modem',
    status: 'online',
    ipAddress: '192.168.1.12',
    port: 161,
    snmpCommunity: 'public',
    parameters: {
      frequency: 11.75,
      rfPower: 60,
      temperature: 38.8,
      signalStrength: -72,
      inputLevel: -18,
      outputLevel: 32,
      errorRate: 0.0008
    },
    configuration: {
      autoMonitoring: true,
      monitoringInterval: 5000,
      alertThreshold: 80
    },
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

module.exports = seedDevices;
