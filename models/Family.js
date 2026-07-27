const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Family = sequelize.define('Family', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  join_code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  }
});

module.exports = Family;
