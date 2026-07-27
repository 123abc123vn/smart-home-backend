const sequelize = require('../config/database');
const User = require('./User');
const Family = require('./Family');
const ShoppingItem = require('./ShoppingItem');
const Task = require('./Task');
const Message = require('./Message');
const SensorData = require('./SensorData');
const Event = require('./Event');
const HealthRecord = require('./HealthRecord');
const Medication = require('./Medication');

// Định nghĩa các mối quan hệ (Associations)
Family.hasMany(User, { foreignKey: 'familyId' });
User.belongsTo(Family, { foreignKey: 'familyId' });

Family.hasMany(ShoppingItem, { foreignKey: 'familyId' });
ShoppingItem.belongsTo(Family, { foreignKey: 'familyId' });

Family.hasMany(Task, { foreignKey: 'familyId' });
Task.belongsTo(Family, { foreignKey: 'familyId' });

Family.hasMany(Message, { foreignKey: 'familyId' });
Message.belongsTo(Family, { foreignKey: 'familyId' });

Family.hasMany(Event, { foreignKey: 'familyId' });
Event.belongsTo(Family, { foreignKey: 'familyId' });

Family.hasMany(HealthRecord, { foreignKey: 'familyId' });
HealthRecord.belongsTo(Family, { foreignKey: 'familyId' });

Family.hasMany(Medication, { foreignKey: 'familyId' });
Medication.belongsTo(Family, { foreignKey: 'familyId' });

User.hasMany(Message, { foreignKey: 'senderId' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

module.exports = {
  sequelize,
  User,
  Family,
  ShoppingItem,
  Task,
  Message,
  SensorData,
  Event,
  HealthRecord,
  Medication
};
