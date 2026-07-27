const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/me', authController.authenticate, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
