const cron = require('node-cron');
const { Op } = require('sequelize');
const SensorData = require('./models/SensorData');
const { devices } = require('./controllers/deviceController');

function startAutomation(aedes) {
  console.log('[*] Automation Rule Engine đã được khởi động.');

  // =========================================================================
  // Quy tắc 1: Tưới cây tự động 
  // Cú pháp '* * * * *' nghĩa là chạy mỗi phút 1 lần.
  // =========================================================================
  cron.schedule('* * * * *', async () => {
    try {
      // Lấy bản ghi cảm biến mới nhất
      const latestData = await SensorData.findOne({
        order: [['createdAt', 'DESC']]
      });

      if (latestData && latestData.soil_moisture !== null) {
        // Nếu độ ẩm đất < 40%
        if (latestData.soil_moisture < 40) {
          // CHỐNG GỬI LỆNH LIÊN TỤC: Kiểm tra trạng thái hiện tại của máy bơm (devices.pump).
          // Nếu máy bơm ĐANG TẮT (false) thì mới tiến hành gửi lệnh BẬT.
          if (!devices.pump) {
            console.log(`[RULE 1] Độ ẩm đất thấp (${latestData.soil_moisture}%). Đang BẬT máy bơm...`);
            
            // 1. Cập nhật trạng thái vào bộ nhớ cục bộ để không bị gửi lại ở phút tiếp theo
            devices.pump = true;

            // 2. Gửi lệnh qua MQTT xuống mạch ESP32
            aedes.publish({
              topic: 'devices/pump/command',
              payload: 'ON'
            });

            // 3. Gửi thông báo Notification tới Mobile App
            aedes.publish({
              topic: 'notifications/rules',
              payload: `Tưới cây tự động đã kích hoạt! (Độ ẩm: ${latestData.soil_moisture}%)`
            });
          }
        } 
        // Bổ sung: Nếu độ ẩm đất >= 60%, tự động TẮT bơm (tránh ngập úng)
        else if (latestData.soil_moisture >= 60) {
          // Chỉ gửi lệnh TẮT nếu máy bơm ĐANG BẬT
          if (devices.pump) {
            console.log(`[RULE 1] Độ ẩm đất đã đủ (${latestData.soil_moisture}%). Đang TẮT máy bơm...`);
            devices.pump = false;
            aedes.publish({
              topic: 'devices/pump/command',
              payload: 'OFF'
            });

            aedes.publish({
              topic: 'notifications/rules',
              payload: `Đã tắt máy bơm vì độ ẩm đất an toàn (${latestData.soil_moisture}%).`
            });
          }
        }
      }
    } catch (error) {
      console.error('[RULE 1] Lỗi khi chạy quy tắc tưới cây tự động:', error.message);
    }
  });

  // =========================================================================
  // Quy tắc 2: Dọn rác dữ liệu
  // Cú pháp '0 0 * * *' nghĩa là chạy vào đúng 00:00 (Nửa đêm) mỗi ngày.
  // =========================================================================
  cron.schedule('0 0 * * *', async () => {
    try {
      console.log('[RULE 2] Bắt đầu dọn dẹp dữ liệu cảm biến cũ hơn 7 ngày...');
      
      // Tính toán thời điểm 7 ngày trước so với thời gian hiện tại
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Dùng Sequelize destroy với điều kiện Op.lt (Less Than - Nhỏ hơn)
      const deletedCount = await SensorData.destroy({
        where: {
          createdAt: {
            [Op.lt]: sevenDaysAgo
          }
        }
      });

      console.log(`[RULE 2] Đã dọn dẹp thành công ${deletedCount} bản ghi cũ.`);
    } catch (error) {
      console.error('[RULE 2] Lỗi khi dọn dẹp dữ liệu:', error.message);
    }
  });
}

module.exports = startAutomation;
