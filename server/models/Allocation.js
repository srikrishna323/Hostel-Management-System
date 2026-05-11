const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  bedNumber: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Vacated'], default: 'Pending' },
  requestedAt: { type: Date, default: Date.now },
  allocatedAt: { type: Date },
  allocatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String }
});

module.exports = mongoose.model('Allocation', allocationSchema);
