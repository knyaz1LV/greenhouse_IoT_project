// db/Log.js

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Log = sequelize.define('Log', {
    // id автоматично створюється Sequelize
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    // DeviceId - Foreign Key автоматично додасться через асоціацію в index.js

    // Показники сенсорів
    temp: { type: DataTypes.DECIMAL },
    humidity: { type: DataTypes.DECIMAL },
    light: { type: DataTypes.INTEGER },
    soilMoisture: { type: DataTypes.DECIMAL }
  }, {
    // Не додавати поля createdAt/updatedAt, оскільки у нас є timestamp
    timestamps: false 
  });

  return Log;
};