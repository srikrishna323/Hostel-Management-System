const express = require('express');
const User = require('../models/User');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get all students (admin only)
router.get('/', authenticate, adminOnly, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password').sort({ name: 1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get student by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select('-password');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update profile
router.put('/profile/update', authenticate, async (req, res) => {
  try {
    const { name, phone, course, year, gender } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, course, year, gender },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
