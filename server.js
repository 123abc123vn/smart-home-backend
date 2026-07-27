require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const { startBroker, aedes } = require('./mqtt/broker');

const authRoutes = require('./routes/authRoutes');
const familyRoutes = require('./routes/familyRoutes');
const familyDataRoutes = require('./routes/familyDataRoutes');
const sensorRoutes = require('./routes/sensorRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const calendarRoutes = require('./routes/calendarRoutes');
const healthRoutes = require('./routes/healthRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Cấu hình Middleware
app.use(cors());
app.use(express.json());

// Khai báo các Routes
app.use('/api/auth', authRoutes);
app.use('/api/family', familyRoutes);
app.use('/api/family-data', familyDataRoutes);
app.use('/api/sensors', sensorRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/health', healthRoutes);

// Khởi tạo Database và chạy Server
sequelize.sync() 
  .then(() => {
    console.log('[*] Database đã kết nối và đồng bộ các bảng thành công.');
    
    // Bắt đầu chạy HTTP Server (Express)
    app.listen(PORT, () => {
      console.log(`[*] HTTP Server đang chạy trên http://localhost:${PORT}`);
    });

    // Bắt đầu chạy MQTT Broker (Aedes)
    startBroker();

    // Khởi động Rule Engine (Automation)
    const startAutomation = require('./automation');
    startAutomation(aedes);
  })
  .catch(err => {
    console.error('[!] Lỗi khi đồng bộ database:', err);
  });
