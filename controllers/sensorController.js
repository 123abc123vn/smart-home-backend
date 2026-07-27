const SensorData = require('../models/SensorData');

exports.getLatestData = async (req, res) => {
  try {
    const data = await SensorData.findOne({
      order: [['createdAt', 'DESC']]
    });
    if (!data) {
      return res.status(404).json({ message: 'Chưa có dữ liệu cảm biến nào' });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    // Lấy 20 dữ liệu mới nhất, sau đó đảo ngược lại để vẽ biểu đồ theo thời gian thực (từ trái qua phải)
    const data = await SensorData.findAll({
      order: [['createdAt', 'DESC']],
      limit: 20
    });
    res.json(data.reverse());
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
