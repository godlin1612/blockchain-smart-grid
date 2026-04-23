require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smartgrid';

const ADMIN = {
  username: 'admin',
  password: 'Admin@123',
  role: 'Admin',
  walletAddress: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266' // Hardhat Account #0
};

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const existing = await User.findOne({ username: ADMIN.username });
  if (existing) {
    console.log(`Admin user "${ADMIN.username}" already exists. Skipping.`);
  } else {
    const hashed = await bcrypt.hash(ADMIN.password, 10);
    const user = new User({ ...ADMIN, password: hashed });
    await user.save();
    console.log(`✅ Admin user created!`);
    console.log(`   Username : ${ADMIN.username}`);
    console.log(`   Password : ${ADMIN.password}`);
    console.log(`   Role     : ${ADMIN.role}`);
    console.log(`   Wallet   : ${ADMIN.walletAddress}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
