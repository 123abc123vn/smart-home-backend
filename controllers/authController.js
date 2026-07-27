const { User } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const JWT_SECRET = 'home-sync-super-secret-key-2026';

// Register
exports.register = async (req, res) => {
  try {
    const { username, password, role } = req.body;
    
    // Check user exists
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) return res.status(400).json({ error: 'Tài khoản đã tồn tại' });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate random 6-character account code
    const account_code = crypto.randomBytes(3).toString('hex').toUpperCase();

    const user = await User.create({
      username,
      password: hashedPassword,
      role: role || 'adult',
      account_code
    });

    res.status(201).json({ message: 'Đăng ký thành công', user: { id: user.id, username: user.username, role: user.role, account_code: user.account_code } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(404).json({ error: 'Không tìm thấy tài khoản' });

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) return res.status(401).json({ error: 'Sai mật khẩu' });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, familyId: user.familyId }, 
      JWT_SECRET, 
      { expiresIn: '30d' }
    );

    res.json({ 
      token, 
      user: { 
        id: user.id, 
        username: user.username, 
        role: user.role, 
        account_code: user.account_code,
        familyId: user.familyId 
      } 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

// Middleware
exports.authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Không có quyền truy cập (Thiếu Token)' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, username, role, familyId }
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token không hợp lệ' });
  }
};
