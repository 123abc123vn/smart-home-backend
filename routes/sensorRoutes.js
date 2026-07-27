const express = require('express');
const router = express.Router();
const sensorController = require('../controllers/sensorController');

// Ở production, bạn nên thêm middleware xác thực (authentication middleware) ở đây
router.get('/latest', sensorController.getLatestData);
router.get('/history', sensorController.getHistory);

module.exports = router;
