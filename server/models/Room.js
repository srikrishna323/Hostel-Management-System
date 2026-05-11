const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  block: { type: String, required: true },
  floor: { type: Number, required: true },
  bedCapacity: { type: Number, required: true, min: 1, max: 10 },
  occupiedBeds: { type: Number, default: 0 },
  type: { type: String, enum: ['Single', 'Double', 'Triple', 'Dormitory'], required: true },
  amenities: [{ type: String }],
  monthlyRent: { type: Number, required: true },
  status: { type: String, enum: ['Available', 'Full', 'Maintenance'], default: 'Available' },
  createdAt: { type: Date, default: Date.now }
});

roomSchema.virtual('availableBeds').get(function() {
  return this.bedCapacity - this.occupiedBeds;
});

roomSchema.pre('save', function(next) {
  if (this.occupiedBeds >= this.bedCapacity) {
    this.status = 'Full';
  } else if (this.status !== 'Maintenance') {
    this.status = 'Available';
  }
  next();
});

module.exports = mongoose.model('Room', roomSchema);
