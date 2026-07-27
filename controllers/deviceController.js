// Sử dụng biến memory tĩnh để lưu trạng thái tạm thời (Trong thực tế nên lưu vào Database)
const devices = {
  light: false,
  pump: false
};

exports.devices = devices;

exports.getDevices = (req, res) => {
  res.json(devices);
};

exports.toggleDevice = (req, res) => {
  const { deviceId, state } = req.body;
  if (devices[deviceId] !== undefined) {
    devices[deviceId] = state;
    
    // Ở hệ thống thực tế, sau khi cập nhật state, 
    // chúng ta sẽ gửi lệnh (publish MQTT) tới mạch ESP32 để mạch đóng/ngắt Relay:
    // aedes.publish({ topic: `devices/${deviceId}/command`, payload: state ? 'ON' : 'OFF' });

    res.json({ message: 'Cập nhật thành công', devices });
  } else {
    res.status(404).json({ message: 'Không tìm thấy thiết bị' });
  }
};
