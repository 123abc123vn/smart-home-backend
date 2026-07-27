const { Aedes } = require('aedes');
const aedes = new Aedes();
const net = require('net');
const http = require('http');
const ws = require('websocket-stream');
const SensorData = require('../models/SensorData');

const PORT = 1883; // Cổng TCP cho phần cứng (ESP32)
const WS_PORT = 8888; // Cổng WebSocket cho Web App (PWA)

function startBroker() {
  // 1. Khởi tạo TCP Server cho mạch ESP32
  const server = net.createServer(aedes.handle);
  server.listen(PORT, function () {
    console.log(`[*] MQTT Broker đang chạy trên cổng TCP ${PORT}`);
  });

  // 2. Khởi tạo WebSocket Server cho Web App (PWA)
  const httpServer = http.createServer();
  ws.createServer({ server: httpServer }, aedes.handle);
  httpServer.listen(WS_PORT, function () {
    console.log(`[*] MQTT-WebSocket Broker đang chạy trên cổng WS ${WS_PORT}`);
  });

  // Sự kiện khi một client (mạch, web, app) kết nối
  aedes.on('client', function (client) {
    console.log(`[MQTT] Client đã kết nối: ${client ? client.id : 'unknown'}`);
  });

  // Sự kiện khi client ngắt kết nối
  aedes.on('clientDisconnect', function (client) {
    console.log(`[MQTT] Client đã ngắt kết nối: ${client ? client.id : 'unknown'}`);
  });

  // Sự kiện khi nhận được tin nhắn (Publish)
  aedes.on('publish', async function (packet, client) {
    // Chỉ xử lý tin nhắn từ client, bỏ qua các tin nhắn hệ thống nội bộ của broker
    if (client) {
      const topic = packet.topic;
      const payload = packet.payload.toString();
      console.log(`[MQTT] Nhận tin nhắn ở topic '${topic}': ${payload}`);

      // Giả sử định dạng topic là: sensors/device_id/data
      if (topic.startsWith('sensors/') && topic.endsWith('/data')) {
        try {
          const data = JSON.parse(payload);
          const deviceId = topic.split('/')[1];
          
          await SensorData.create({
            deviceId,
            temperature: data.temperature,
            humidity: data.humidity,
            soil_moisture: data.soil_moisture
          });
          console.log(`[DB] Đã lưu dữ liệu cảm biến cho thiết bị: ${deviceId}`);
        } catch (error) {
          console.error('[DB] Lỗi khi lưu dữ liệu cảm biến:', error.message);
        }
      }
    }
  });
}

module.exports = { startBroker, aedes };
