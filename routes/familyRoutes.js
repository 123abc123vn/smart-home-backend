const express = require('express');
const router = express.Router();
const familyController = require('../controllers/familyController');
const { authenticate } = require('../controllers/authController');

router.post('/create', authenticate, familyController.createFamily);
router.post('/join', authenticate, familyController.joinFamily);
router.get('/info', authenticate, familyController.getFamilyInfo);

module.exports = router;
