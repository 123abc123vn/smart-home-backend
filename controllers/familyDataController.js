const { ShoppingItem, Task, Message, User } = require('../models');

// --- Shopping List ---
exports.getShoppingList = async (req, res) => {
    try {
        const items = await ShoppingItem.findAll({ where: { familyId: req.user.familyId } });
        res.json(items);
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

exports.addShoppingItem = async (req, res) => {
    try {
        const item = await ShoppingItem.create({ name: req.body.name, familyId: req.user.familyId });
        res.json(item);
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

exports.updateShoppingItem = async (req, res) => {
    try {
        const item = await ShoppingItem.findOne({ where: { id: req.params.id, familyId: req.user.familyId } });
        if(!item) return res.status(404).json({ error: 'Not found' });
        await item.update(req.body);
        res.json(item);
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

exports.deleteShoppingItem = async (req, res) => {
    try {
        const item = await ShoppingItem.findOne({ where: { id: req.params.id, familyId: req.user.familyId } });
        if(!item) return res.status(404).json({ error: 'Not found' });
        await item.destroy();
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

// --- Tasks (Chores) ---
exports.getTasks = async (req, res) => {
    try {
        const tasks = await Task.findAll({ where: { familyId: req.user.familyId } });
        res.json(tasks);
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

exports.addTask = async (req, res) => {
    if (req.user.role !== 'adult') return res.status(403).json({ error: 'Trẻ em không được phép thêm task' });
    try {
        const task = await Task.create({ name: req.body.name, points: req.body.points, familyId: req.user.familyId });
        res.json(task);
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

exports.updateTask = async (req, res) => {
    if (req.user.role !== 'adult') return res.status(403).json({ error: 'Trẻ em không được phép sửa task' });
    try {
        const task = await Task.findOne({ where: { id: req.params.id, familyId: req.user.familyId } });
        if(!task) return res.status(404).json({ error: 'Not found' });
        await task.update(req.body);
        res.json(task);
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

exports.deleteTask = async (req, res) => {
    if (req.user.role !== 'adult') return res.status(403).json({ error: 'Trẻ em không được phép xóa task' });
    try {
        const task = await Task.findOne({ where: { id: req.params.id, familyId: req.user.familyId } });
        if(!task) return res.status(404).json({ error: 'Not found' });
        await task.destroy();
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

// --- Messages ---
exports.getMessages = async (req, res) => {
    try {
        const messages = await Message.findAll({ 
            where: { familyId: req.user.familyId },
            include: [{ model: User, as: 'sender', attributes: ['id', 'username', 'role'] }]
        });
        res.json(messages);
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};

exports.addMessage = async (req, res) => {
    try {
        const msg = await Message.create({ text: req.body.text, familyId: req.user.familyId, senderId: req.user.id });
        const msgWithSender = await Message.findByPk(msg.id, { include: [{ model: User, as: 'sender', attributes: ['id', 'username', 'role'] }] });
        res.json(msgWithSender);
    } catch (e) { res.status(500).json({ error: 'Server error' }); }
};
