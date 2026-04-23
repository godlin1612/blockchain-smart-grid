const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function getIds() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smartgrid');
  const users = await User.find({ username: { $regex: /^(consumer|prosumer)/ } });
  console.log(JSON.stringify(users.map(u => ({ id: u._id, username: u.username, role: u.role }))));
  process.exit();
}

getIds();
