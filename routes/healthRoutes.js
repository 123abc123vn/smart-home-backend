const express = require('express');
const router = express.Router();
const { HealthRecord, Medication } = require('../models');

// --- HEALTH RECORDS (Nhật ký khám bệnh) ---

router.get('/records', async (req, res) => {
  try {
    const records = await HealthRecord.findAll({ order: [['createdAt', 'DESC']] });
    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

router.post('/records', async (req, res) => {
  try {
    const { person, date, content, familyId } = req.body;
    const record = await HealthRecord.create({ person, date, content, familyId });
    res.json(record);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

router.put('/records/:id', async (req, res) => {
  try {
    const { person, date, content } = req.body;
    await HealthRecord.update({ person, date, content }, { where: { id: req.params.id } });
    const updated = await HealthRecord.findByPk(req.params.id);
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

router.delete('/records/:id', async (req, res) => {
  try {
    await HealthRecord.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// --- MEDICATIONS (Lịch uống thuốc) ---

router.get('/medications', async (req, res) => {
  try {
    const meds = await Medication.findAll();
    res.json(meds);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

router.post('/medications', async (req, res) => {
  try {
    const { person, name, time, familyId } = req.body;
    const med = await Medication.create({ person, name, time, familyId, done: false });
    res.json(med);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

router.put('/medications/:id', async (req, res) => {
  try {
    const { person, name, time, done } = req.body;
    await Medication.update({ person, name, time, done }, { where: { id: req.params.id } });
    const updated = await Medication.findByPk(req.params.id);
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

router.delete('/medications/:id', async (req, res) => {
  try {
    await Medication.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;
