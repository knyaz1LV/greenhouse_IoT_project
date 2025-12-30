// middleware/auth.js (API Version)
const jwt = require('jsonwebtoken');
const jwtSecret = process.env.JWT_SECRET || 'secret';

module.exports = {
    isAuthenticated: (req, res, next) => {
        // Шукаємо токен: або в заголовку Authorization: Bearer <token>, або в куках (як резерв)
        let token = req.headers['authorization'];
        
        if (token && token.startsWith('Bearer ')) {
            token = token.slice(7, token.length);
        } else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        if (!token) {
            return res.status(401).json({ success: false, message: 'Немає доступу. Токен відсутній.' });
        }

        try {
            const decoded = jwt.verify(token, jwtSecret);
            req.user = decoded; // Зберігаємо дані юзера в запиті
            next();
        } catch (err) {
            return res.status(401).json({ success: false, message: 'Невірний токен.' });
        }
    },

    isAdmin: (req, res, next) => {
        if (req.user && req.user.role === 'admin') {
            return next();
        }
        return res.status(403).json({ success: false, message: 'Доступ заборонено. Потрібні права адміністратора.' });
    }
};