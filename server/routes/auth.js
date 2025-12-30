// routes/auth.js (REST API Version)
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../db');
const { Op } = require('sequelize');

const jwtSecret = process.env.JWT_SECRET || 'secret';

// POST /register
router.post('/register', async (req, res) => {
    try {
        const { username, email, password, confirmPassword } = req.body;

        // Валідація
        if (password !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Паролі не співпадають' });
        }

        const existingUser = await User.findOne({ 
            where: { [Op.or]: [{ username }, { email }] } 
        });

        if (existingUser) {
            return res.status(409).json({ success: false, message: 'Користувач вже існує' });
        }

        // Перший користувач стає адміном
        const usersCount = await User.count();
        const role = usersCount === 0 ? 'admin' : 'user';

        const newUser = await User.create({ username, email, password, role });

        res.status(201).json({ 
            success: true, 
            message: 'Реєстрація успішна',
            user: { id: newUser.id, username: newUser.username, role: newUser.role } 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// POST /login
router.post('/login', async (req, res) => {
    try {
        const { loginInput, password } = req.body;

        const user = await User.findOne({ 
            where: { [Op.or]: [{ username: loginInput }, { email: loginInput }] } 
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: 'Невірний логін або пароль' });
        }

        // Генеруємо токен
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role }, 
            jwtSecret, 
            { expiresIn: '24h' } 
        );

        // Віддаємо токен і дані юзера
        // (Фронтенд сам вирішить, куди зберегти токен - в localStorage чи куки)
        res.json({ 
            success: true, 
            token, 
            user: { 
                id: user.id, 
                username: user.username, 
                email: user.email, 
                role: user.role 
            } 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// GET /logout (Просто кажемо клієнту видалити токен)
router.get('/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;