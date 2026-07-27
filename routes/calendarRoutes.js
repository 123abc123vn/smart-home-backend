const express = require('express');
const router = express.Router();
const { Event } = require('../models');

// GET: Lấy sự kiện
router.get('/', async (req, res) => {
  try {
    const events = await Event.findAll(); // Có thể lọc theo familyId sau này
    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// POST: Thêm sự kiện
router.post('/', async (req, res) => {
  try {
    const { title, date, type, familyId } = req.body;
    const event = await Event.create({ title, date, type, familyId });
    res.json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;
