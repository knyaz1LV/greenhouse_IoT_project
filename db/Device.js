// db/Device.js (КОРЕКЦІЯ: ВИДАЛЕНО defaultValue)

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Device = sequelize.define('Device', {
    // id автоматично створюється Sequelize
    deviceId: { // Унікальний ID, який ми будемо передавати в ESP32
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    // UserId - Foreign Key автоматично додасться через асоціацію в index.js

    // --- Правила для керування теплицею ---
    // Початкові значення будуть null, доки користувач не задасть правила.

    // Температура Повітря (Градуси Цельсія)
    tempMin: { 
        type: DataTypes.DECIMAL,
    },
    tempMax: {
      type: DataTypes.DECIMAL,
    },

    // Вологість Повітря (Відсотки)
    humidityMin: {
      type: DataTypes.DECIMAL,
    },
    humidityMax: {
        type: DataTypes.DECIMAL,
    },

    // Рівень Освітлення (Люкси)
    lightMin: {
      type: DataTypes.INTEGER,
    },

    // Вологість Ґрунту (Відсотки)
    soilMoistureMin: {
      type: DataTypes.DECIMAL,
    },
    soilMoistureMax: {
        type: DataTypes.DECIMAL,
    }
    
  });

  return Device;
};