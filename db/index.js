// db/index.js

const { Sequelize } = require('sequelize');
const path = require('path');

// Ініціалізація Sequelize. Використовуємо SQLite, база даних буде у файлі database.sqlite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'), // Шлях до файлу БД
  logging: false, // Відключити логи SQL-запитів у консолі
});

// Визначення моделей
const User = require('./User')(sequelize);
const Device = require('./Device')(sequelize);
const Log = require('./Log')(sequelize);

// --- Визначення Зв'язків (Associations) ---

// 1. Користувач може мати багато Пристроїв (One-to-Many)
User.hasMany(Device, { foreignKey: 'UserId', onDelete: 'CASCADE' });
Device.belongsTo(User, { foreignKey: 'UserId' });

// 2. Пристрій може мати багато Записів логів (One-to-Many)
Device.hasMany(Log, { foreignKey: 'DeviceId', onDelete: 'CASCADE' });
Log.belongsTo(Device, { foreignKey: 'DeviceId' });


// Експорт об'єктів для доступу в server.js
module.exports = {
  sequelize,
  User,
  Device,
  Log
};