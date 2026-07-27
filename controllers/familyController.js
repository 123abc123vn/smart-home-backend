const { Family, User } = require('../models');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'home-sync-super-secret-key-2026';

// Tạo mới một Gia đình
exports.createFamily = async (req, res) => {
  try {
    const { name } = req.body;
    const user_id = req.user.id; // Lấy từ middleware authenticate

    // Kiểm tra user đã có gia đình chưa
    const user = await User.findByPk(user_id);
    if (user.familyId) return res.status(400).json({ error: 'Bạn đã ở trong một gia đình rồi' });

    // Tạo mã ghép nối ngẫu nhiên 8 ký tự
    const join_code = crypto.randomBytes(4).toString('hex').toUpperCase();

    const family = await Family.create({ name, join_code });

    // Cập nhật familyId cho User
    user.familyId = family.id;
    await user.save();

    // Sinh token mới (có familyId)
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, familyId: user.familyId }, 
      JWT_SECRET, 
      { expiresIn: '30d' }
    );

    res.json({ message: 'Tạo Gia đình thành công', family, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

// Gia nhập Gia đình thông qua Account Code của một người khác (như yêu cầu)
// Hoặc thông qua join_code của Family
exports.joinFamily = async (req, res) => {
  try {
    const { join_code, account_code } = req.body;
    const user_id = req.user.id;

    const user = await User.findByPk(user_id);
    if (user.familyId) return res.status(400).json({ error: 'Bạn đã ở trong một gia đình rồi' });

    let family;
    
    // Cách 1: Vào bằng mã của người dùng khác (account_code)
    if (account_code) {
        const otherUser = await User.findOne({ where: { account_code } });
        if (!otherUser || !otherUser.familyId) {
            return res.status(404).json({ error: 'Không tìm thấy gia đình của người dùng này' });
        }
        family = await Family.findByPk(otherUser.familyId);
    } 
    // Cách 2: Vào bằng mã gia đình (join_code)
    else if (join_code) {
        family = await Family.findOne({ where: { join_code } });
    }

    if (!family) return res.status(404).json({ error: 'Mã không hợp lệ hoặc gia đình không tồn tại' });

    // Liên kết user vào gia đình
    user.familyId = family.id;
    await user.save();

    // Sinh token mới (có familyId)
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, familyId: user.familyId }, 
      JWT_SECRET, 
      { expiresIn: '30d' }
    );

    res.json({ message: 'Gia nhập Gia đình thành công', family, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

// Lấy thông tin gia đình hiện tại
exports.getFamilyInfo = async (req, res) => {
    try {
        const familyId = req.user.familyId;
        if (!familyId) return res.status(404).json({ error: 'Bạn chưa có gia đình' });

        const family = await Family.findByPk(familyId, {
            include: [{ model: User, attributes: ['id', 'username', 'role', 'account_code'] }]
        });

        res.json({ family });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi server' });
    }
};
