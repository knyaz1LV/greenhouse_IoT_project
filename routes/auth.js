// routes/auth.js (ПОВНИЙ ВМІСТ)

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../db'); 
const jwtSecret = process.env.JWT_SECRET;
const { isAuthenticated } = require('../middleware/auth'); // Використовуємо для кореневого маршруту


// Middleware для перевірки, чи користувач вже залогінений (для '/')
// Якщо залогінений, перенаправляє на дашборд. Якщо ні, викликає next()
router.get('/', isAuthenticated, (req, res) => {
    // Якщо isAuthenticated спрацював (тобто req.user існує),
    // він вже перенаправив користувача у middleware.
    // Якщо ж токена немає, isAuthenticated перенаправляє на /login.
    // Тому цей код тут майже не потрібен, але для чистоти:
    // Якщо користувач не має токена і не був перенаправлений,
    // він має бути перенаправлений на login
    res.redirect('/login');
});

// 2. GET /register - Сторінка реєстрації
router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

// POST /register - Реєстрація (З АВТО-АДМІНОМ)
router.post('/register', async (req, res) => {
    try {
        const { username, email, password, confirmPassword } = req.body;

        // 1. Валідація
        if (!username || !email || !password || !confirmPassword) {
            return res.render('register', { error: 'Будь ласка, заповніть всі поля' });
        }
        if (password !== confirmPassword) {
            return res.render('register', { error: 'Паролі не співпадають!' });
        }

        const { Op } = require('sequelize'); 
        const existingUser = await User.findOne({ 
            where: { [Op.or]: [{ username }, { email }] } 
        });

        if (existingUser) {
            if (existingUser.email === email) return res.render('register', { error: 'Email вже зайнятий.' });
            return res.render('register', { error: 'Логін вже зайнятий.' });
        }

        // === НОВА ЛОГІКА: ВИЗНАЧЕННЯ РОЛІ ===
        // Рахуємо, скільки юзерів вже є в базі
        const usersCount = await User.count();
        
        // Якщо 0 юзерів -> роль 'admin', інакше -> 'user'
        const role = usersCount === 0 ? 'admin' : 'user';
        // ======================================

        // 4. Створення користувача з правильною роллю
        await User.create({
            username: username,
            email: email,
            password: password,
            role: role // <--- Додали це поле
        });

        // 5. Успіх
        res.redirect('/login?success=registered');

    } catch (error) {
        console.error("Помилка реєстрації:", error);
        if (error.name === 'SequelizeValidationError') {
             return res.render('register', { error: 'Помилка даних: Некоректний Email.' });
        }
        res.render('register', { error: 'Помилка сервера.' });
    }
});

// 4. GET /login - Сторінка входу (ОНОВЛЕНО)
router.get('/login', (req, res) => {
    // Перевіряємо, чи є параметр ?success=registered в URL
    const success = req.query.success === 'registered';
    res.render('login', { error: null, success: success });
});

// 5. POST /login - Обробка входу (ОНОВЛЕНО: Логін АБО Email)
router.post('/login', async (req, res) => {
    // Тепер ми беремо loginInput замість username
    const { loginInput, password } = req.body;
    const { Op } = require('sequelize'); // Потрібно для оператора АБО

    try {
        // Шукаємо користувача, де (username = loginInput) АБО (email = loginInput)
        const user = await User.findOne({ 
            where: { 
                [Op.or]: [
                    { username: loginInput },
                    { email: loginInput }
                ]
            } 
        });

        if (!user) {
            return res.render('login', { error: 'Неправильний логін/email або пароль.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render('login', { error: 'Неправильний логін/email або пароль.' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role }, 
            jwtSecret, 
            { expiresIn: '1h' } 
        );

        res.cookie('token', token, { httpOnly: true, maxAge: 3600000 });
        
        // Перенаправлення залежно від ролі
        if (user.role === 'admin') {
            res.redirect('/dashboard/admin');
        } else {
            res.redirect('/dashboard/user');
        }

    } catch (error) {
        console.error('Помилка входу:', error);
        res.render('login', { error: 'Помилка сервера при вході.' });
    }
});

// 6. GET /logout - Вихід
router.get('/logout', (req, res) => {
    res.clearCookie('token'); 
    res.redirect('/');
});


module.exports = router;