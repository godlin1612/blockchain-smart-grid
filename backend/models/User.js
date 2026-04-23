const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Consumer', 'Prosumer', 'Admin'], default: 'Consumer' },
  walletAddress: { type: String, default: '' },
});

module.exports = mongoose.model('User', userSchema);
