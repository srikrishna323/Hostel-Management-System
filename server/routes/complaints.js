const express = require('express');
const Complaint = require('../models/Complaint');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get complaints
router.get('/', authenticate, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') query.student = req.user._id;
    
    const { status, category, priority } = req.query;
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    
    const complaints = await Complaint.find(query)
      .populate('student', 'name email studentId')
      .populate('room', 'roomNumber block floor')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit complaint (student)
router.post('/', authenticate, async (req, res) => {
  try {
    const { roomId, title, description, category, priority } = req.body;
    
    const complaint = new Complaint({
      student: req.user._id,
      room: roomId,
      title, description, category, priority
    });
    await complaint.save();
    await complaint.populate(['student', 'room']);
    res.status(201).json(complaint);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update complaint status (admin)
router.put('/:id/status', authenticate, adminOnly, async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    
    complaint.status = status;
    complaint.adminNotes = adminNotes;
    complaint.updatedAt = new Date();
    if (status === 'Resolved' || status === 'Closed') {
      complaint.resolvedAt = new Date();
      complaint.resolvedBy = req.user._id;
    }
    await complaint.save();
    await complaint.populate(['student', 'room', 'resolvedBy']);
    res.json(complaint);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete complaint
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'admin' && complaint.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    await complaint.deleteOne();
    res.json({ message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Stats
router.get('/stats/summary', authenticate, adminOnly, async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const pending = await Complaint.countDocuments({ status: 'Pending' });
    const inProgress = await Complaint.countDocuments({ status: 'In Progress' });
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    res.json({ total, pending, inProgress, resolved });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
