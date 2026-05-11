const express = require('express');
const Room = require('../models/Room');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get all rooms
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, block, floor } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (block) filter.block = block;
    if (floor) filter.floor = floor;
    
    const rooms = await Room.find(filter).sort({ block: 1, floor: 1, roomNumber: 1 });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single room
router.get('/:id', authenticate, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create room (admin only)
router.post('/', authenticate, adminOnly, async (req, res) => {
  try {
    const room = new Room(req.body);
    await room.save();
    res.status(201).json(room);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update room (admin only)
router.put('/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete room (admin only)
router.delete('/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (room.occupiedBeds > 0) return res.status(400).json({ message: 'Cannot delete room with occupants' });
    await room.deleteOne();
    res.json({ message: 'Room deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get room stats
router.get('/stats/summary', authenticate, adminOnly, async (req, res) => {
  try {
    const total = await Room.countDocuments();
    const available = await Room.countDocuments({ status: 'Available' });
    const full = await Room.countDocuments({ status: 'Full' });
    const maintenance = await Room.countDocuments({ status: 'Maintenance' });
    const totalBeds = await Room.aggregate([{ $group: { _id: null, total: { $sum: '$bedCapacity' }, occupied: { $sum: '$occupiedBeds' } } }]);
    
    res.json({ total, available, full, maintenance, totalBeds: totalBeds[0]?.total || 0, occupiedBeds: totalBeds[0]?.occupied || 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
