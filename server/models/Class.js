const mongoose = require('mongoose');

const ClassSchema = new mongoose.Schema({
  title: String,
  instructorId: mongoose.Types.ObjectId,
  startsAt: Date,
  durationMinutes: Number,
  participants: [mongoose.Types.ObjectId],
}, { timestamps: true });

module.exports = mongoose.models.Class || mongoose.model('Class', ClassSchema);
