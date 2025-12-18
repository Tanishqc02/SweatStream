const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'trainer'], default: 'user' },
  firstName: String,
  lastName: String,
  enrolledClasses: [mongoose.Types.ObjectId],
}, { timestamps: true });

// Instance method: compare password
UserSchema.methods.comparePassword = async function(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
