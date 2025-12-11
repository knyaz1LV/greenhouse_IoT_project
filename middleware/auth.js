// middleware/auth.js

const jwt = require('jsonwebtoken');
// Використовуємо .env змінну для секретного ключа
const jwtSecret = process.env.JWT_SECRET; 

// Функція-посередник для перевірки авторизації (ЗАХИСТ МАРШРУТІВ)
exports.isAuthenticated = (req, res, next) => {
    // Токен знаходиться у кукі
    const token = req.cookies.token; 

    if (!token) {
        // Якщо токена немає, чистимо кукі та перенаправляємо на сторінку входу
        res.clearCookie('token'); 
        return res.redirect('/login');
    }

    try {
        // Верифікація токена
        const decoded = jwt.verify(token, jwtSecret);
        req.user = decoded; // Зберігаємо дані користувача у запиті
        next(); // Продовжуємо виконання маршруту
    } catch (err) {
        // Якщо токен недійсний
        res.clearCookie('token');
        return res.redirect('/login');
    }
};

// Функція-посередник для перевірки ролі Адміна
exports.isAdmin = (req, res, next) => {
    // Перевіряємо, чи користувач авторизований та має роль "admin"
    if (req.user && req.user.role === 'admin') {
        next(); // Якщо Адмін, продовжуємо
    } else {
        // Якщо не Адмін, забороняємо доступ
        res.status(403).render('error', { message: 'Доступ заборонено. Потрібні права адміністратора.' });
    }
};