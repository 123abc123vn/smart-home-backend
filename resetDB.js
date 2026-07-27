const { sequelize } = require('./models');

async function resetDatabase() {
  try {
    console.log('🔄 Đang tiến hành làm sạch Database (Xóa toàn bộ bảng và dữ liệu)...');
    
    // force: true sẽ DROP TABLE IF EXISTS rồi CREATE TABLE mới
    await sequelize.sync({ force: true });
    
    console.log('✅ Đã làm sạch Database và khởi tạo lại cấu trúc thành công!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi reset Database:', error);
    process.exit(1);
  }
}

resetDatabase();
