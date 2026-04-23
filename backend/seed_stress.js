require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smartgrid';

async function seedStress() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB for Stress Test Seeding...');

  const password = await bcrypt.hash('Stress@123', 10);
  const users = [];

  // Create 10 Consumers
  for (let i = 1; i <= 10; i++) {
    users.push({
      username: `consumer_${i}`,
      password: password,
      role: 'Consumer',
      walletAddress: '' // To be linked via UI or simulated
    });
  }

  // Create 5 Prosumers
  for (let i = 1; i <= 5; i++) {
    users.push({
      username: `prosumer_${i}`,
      password: password,
      role: 'Prosumer',
      walletAddress: '' 
    });
  }

  for (const userData of users) {
    const existing = await User.findOne({ username: userData.username });
    if (!existing) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Created: ${userData.username} (${userData.role})`);
    } else {
      console.log(`⏩ Skipping: ${userData.username} (Already exists)`);
    }
  }

  console.log('--- SEEDING COMPLETE ---');
  await mongoose.disconnect();
  process.exit(0);
}

seedStress().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
