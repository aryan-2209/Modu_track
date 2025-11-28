const Device = require('../models/Device');
const seedDevices = require('../data/seedDevices');

/**
 * Seeds the database with demo devices
 * Only adds devices if they don't already exist
 */
async function seedDatabase() {
  try {
    // Check if devices already exist
    const existingDevices = await Device.countDocuments();
    
    if (existingDevices > 0) {
      console.log(`⊘ Database already has ${existingDevices} device(s). Skipping seed.`);
      return;
    }

    // Insert seed devices
    const insertedDevices = await Device.insertMany(seedDevices);
    console.log(`✓ Successfully seeded ${insertedDevices.length} demo devices:`);
    insertedDevices.forEach(device => {
      console.log(`  - ${device.name} (${device.type}) at ${device.ipAddress}`);
    });
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
}

module.exports = seedDatabase;
