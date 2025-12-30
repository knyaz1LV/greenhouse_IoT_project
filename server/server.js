// server.js (API + WebSockets Version)
require('dotenv').config();
const express = require('express');
const http = require('http'); // Потрібно для Socket.io
const { Server } = require('socket.io'); // Імпорт Socket.io
const cors = require('cors');
const cookieParser = require('cookie-parser');
const db = require('./db');

// Ініціалізація
const app = express();
const server = http.createServer(app); // Створюємо HTTP сервер явно

// Налаштування WebSockets (Socket.io)
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // Адреса майбутнього React фронтенду
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors({
    origin: "http://localhost:5173", // Дозволяємо запити з фронтенду
    credentials: true // Дозволяємо передачу кук/токенів
}));
app.use(express.json()); // Читаємо JSON з тіла запитів
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// === ВАЖЛИВО: Додаємо io в request, щоб використовувати його в роутах ===
app.use((req, res, next) => {
    req.io = io; 
    next();
});

// Підключення бази даних
db.sequelize.sync()
    .then(() => console.log('✅ Database connected & synced'))
    .catch(err => console.error('❌ DB Error:', err));

// Маршрути (Ми їх оновимо на наступних кроках)
app.use('/', require('./routes/auth')); 
app.use('/api', require('./routes/api')); 

// Логіка підключення клієнтів через WebSockets
io.on('connection', (socket) => {
    console.log('🔌 New WebSocket connection:', socket.id);

    socket.on('disconnect', () => {
        console.log('🔌 Disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 Server (API + Socket) running on port ${PORT}`));