const express = require('express');
const Allocation = require('../models/Allocation');
const Room = require('../models/Room');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get all allocations (admin) or my allocation (student)
router.get('/', authenticate, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      query.student = req.user._id;
    }
    const allocations = await Allocation.find(query)
      .populate('student', 'name email studentId course year phone')
      .populate('room', 'roomNumber block floor type monthlyRent amenities')
      .populate('allocatedBy', 'name')
      .sort({ requestedAt: -1 });
    res.json(allocations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Request allocation (student)
router.post('/request', authenticate, async (req, res) => {
  try {
    const { roomId, startDate } = req.body;
    
    // Check if student already has active allocation
    const existingAlloc = await Allocation.findOne({ 
      student: req.user._id, 
      status: { $in: ['Pending', 'Approved'] } 
    });
    if (existingAlloc) return res.status(400).json({ message: 'You already have an active allocation request' });
    
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (room.status !== 'Available') return res.status(400).json({ message: 'Room is not available' });
    if (room.availableBeds <= 0) return res.status(400).json({ message: 'Room is at full capacity' });
    
    const allocation = new Allocation({
      student: req.user._id,
      room: roomId,
      bedNumber: room.occupiedBeds + 1,
      startDate: startDate || new Date(),
      status: 'Pending'
    });
    await allocation.save();
    await allocation.populate(['student', 'room']);
    res.status(201).json(allocation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Approve/Reject allocation (admin)
router.put('/:id/status', authenticate, adminOnly, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const allocation = await Allocation.findById(req.params.id).populate('room');
    
    if (!allocation) return res.status(404).json({ message: 'Allocation not found' });
    
    if (status === 'Approved' && allocation.status === 'Pending') {
      const room = await Room.findById(allocation.room._id);
      if (room.occupiedBeds >= room.bedCapacity) {
        return res.status(400).json({ message: 'Room capacity exceeded' });
      }
      room.occupiedBeds += 1;
      await room.save();
      allocation.allocatedAt = new Date();
      allocation.allocatedBy = req.user._id;
    }
    
    if (status === 'Vacated' && allocation.status === 'Approved') {
      const room = await Room.findById(allocation.room._id);
      room.occupiedBeds = Math.max(0, room.occupiedBeds - 1);
      await room.save();
      allocation.endDate = new Date();
    }
    
    allocation.status = status;
    allocation.notes = notes;
    await allocation.save();
    await allocation.populate(['student', 'room', 'allocatedBy']);
    res.json(allocation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete allocation request (student - only pending)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const allocation = await Allocation.findById(req.params.id);
    if (!allocation) return res.status(404).json({ message: 'Not found' });
    
    if (req.user.role !== 'admin' && allocation.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    if (allocation.status !== 'Pending') return res.status(400).json({ message: 'Can only cancel pending requests' });
    
    await allocation.deleteOne();
    res.json({ message: 'Request cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
