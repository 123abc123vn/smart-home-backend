const express = require('express');
const router = express.Router();
const dataController = require('../controllers/familyDataController');
const { authenticate } = require('../controllers/authController');

// Middleware yêu cầu đăng nhập & đã vào family
const requireFamily = (req, res, next) => {
    if (!req.user || !req.user.familyId) return res.status(403).json({ error: 'Cần tham gia một gia đình' });
    next();
};

router.use(authenticate);
router.use(requireFamily);

// Shopping List
router.get('/shopping', dataController.getShoppingList);
router.post('/shopping', dataController.addShoppingItem);
router.put('/shopping/:id', dataController.updateShoppingItem);
router.delete('/shopping/:id', dataController.deleteShoppingItem);

// Tasks
router.get('/tasks', dataController.getTasks);
router.post('/tasks', dataController.addTask);
router.put('/tasks/:id', dataController.updateTask);
router.delete('/tasks/:id', dataController.deleteTask);

// Messages
router.get('/messages', dataController.getMessages);
router.post('/messages', dataController.addMessage);

module.exports = router;
