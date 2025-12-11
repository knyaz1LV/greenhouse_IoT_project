// server.js

// Імпорти:
require('dotenv').config(); 
const express = require('express');
const cookieParser = require('cookie-parser');
const { sequelize, User, Device, Log } = require('./db'); 
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware (посередники)
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); 

// Налаштування EJS та статичних файлів
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));


// --- ІМПОРТ МАРШРУТІВ ---
const authRoutes = require('./routes/auth');
const apiRoutes = require('./routes/api');
const dashboardRoutes = require('./routes/dashboard'); 

app.get('/', (req, res) => {
    // Якщо у вас використовується Passport.js або інший спосіб, 
    // req.user міститиме інформацію про авторизованого користувача
    res.render('index', { user: req.user });
});
// --- ПІДКЛЮЧЕННЯ МАРШРУТІВ ---
app.use('/', authRoutes); // <--- РОЗКОМЕНТОВАНО! (Повинно бути першим для логіну/реєстрації)

// Видаліть тимчасовий блок app.get('/', ...)

app.use('/api', apiRoutes); 
app.use('/dashboard', dashboardRoutes); // Маршрути, захищені авторизацією


// --- СИНХРОНІЗАЦІЯ БД та ЗАПУСК СЕРВЕРА ---
async function startServer() {
  try {
    // Створення таблиць у базі даних (якщо вони ще не існують)
    await sequelize.sync({ force: false }); 
    console.log('База даних синхронізована. Таблиці готові.');

    app.listen(PORT, () => {
      console.log(`Сервер працює на http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Помилка запуску сервера:', error);
  }
}

startServer();