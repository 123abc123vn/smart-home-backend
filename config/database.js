require('dotenv').config();
const { Sequelize } = require('sequelize');

let sequelize;

if (process.env.DATABASE_URL) {
  // Kết nối với PostgreSQL trên Cloud (VD: Supabase)
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false // Bắt buộc cho đa số cloud database
      }
    },
    logging: false
  });
} else {
  // Fallback về SQLite nếu chưa có cấu hình (Phòng hờ)
  const path = require('path');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../database.sqlite'),
    logging: false
  });
  console.warn('⚠️ CẢNH BÁO: Không tìm thấy DATABASE_URL. Hệ thống đang fallback về SQLite cục bộ.');
}

module.exports = sequelize;
