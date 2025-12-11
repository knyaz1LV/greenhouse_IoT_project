// routes/dashboard.js (ФІНАЛЬНА ВЕРСІЯ З МОЖЛИВОСТЯМИ АДМІНА)

const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth'); 
const { Device, User, Log } = require('../db');
const Sequelize = require('sequelize'); 
const { Op } = Sequelize;

// ==================================================================
// 🚦 ГОЛОВНИЙ МАРШРУТ
// ==================================================================
router.get('/', isAuthenticated, async (req, res) => {
   if (req.user.role === 'admin') {
        return res.redirect('/dashboard/admin'); 
    } else {
        return res.redirect('/dashboard/user'); 
    }
});

// ==================================================================
// 👤 СЕКЦІЯ КОРИСТУВАЧА
// ==================================================================

// 1. ГОЛОВНА СТОРІНКА ЮЗЕРА
router.get('/user', isAuthenticated, async (req, res) => {
    try {
        const rawDevices = await Device.findAll({ where: { UserId: req.user.id } });
        const devices = await attachStatusToDevices(rawDevices); // Виніс в функцію для перевикористання

        res.render('user_dashboard', {
            user: req.user,
            devices: devices
        });
    } catch (error) {
        console.error("User Dash Error:", error);
        res.render('error', { message: 'Помилка завантаження даних.' });
    }
});

// 2. ДОДАВАННЯ ПРИСТРОЮ
router.get('/add-device', isAuthenticated, (req, res) => {
    res.render('add_device', { user: req.user, error: null });
});

router.post('/add-device', isAuthenticated, async (req, res) => {
    let { deviceId } = req.body;
    if (!deviceId) return res.redirect('/dashboard/add-device');
    deviceId = deviceId.trim(); 

    try {
        const existingDevice = await Device.findOne({ where: { deviceId } });

        if (existingDevice) {
            if (existingDevice.UserId) {
                if (existingDevice.UserId === req.user.id) {
                    // Якщо адмін додає свій же пристрій - вертаємо в адмінку, якщо юзер - до юзера
                    return req.user.role === 'admin' ? res.redirect('/dashboard/admin') : res.redirect('/dashboard/user');
                }
                return res.render('add_device', { user: req.user, error: `Цей пристрій вже зайнятий.` });
            } else {
                await existingDevice.update({ UserId: req.user.id });
                return req.user.role === 'admin' ? res.redirect('/dashboard/admin') : res.redirect('/dashboard/user');
            }
        } else {
            await Device.create({
                deviceId: deviceId, UserId: req.user.id,
                tempMin: 0, tempMax: 50, humidityMin: 0, humidityMax: 100,
                soilMoistureMin: 0, soilMoistureMax: 100, lightMin: 0
            });
            return req.user.role === 'admin' ? res.redirect('/dashboard/admin') : res.redirect('/dashboard/user');
        }
    } catch (error) {
        res.render('add_device', { user: req.user, error: 'Помилка сервера.' });
    }
});

// 3. ДЕТАЛІ ПРИСТРОЮ
router.get('/device/:id', isAuthenticated, async (req, res) => {
    try {
        const device = await Device.findOne({ where: { id: req.params.id, UserId: req.user.id } });
        if (!device) return req.user.role === 'admin' ? res.redirect('/dashboard/admin') : res.redirect('/dashboard/user');

        const logs = await Log.findAll({ where: { DeviceId: device.id }, order: [['timestamp', 'DESC']], limit: 50 });
        const latest = logs.length > 0 ? logs[0] : null;

        res.render('device_details', { user: req.user, device, logs, latest });
    } catch (error) {
        res.render('error', { message: 'Помилка відкриття пристрою' });
    }
});

// 4. НАЛАШТУВАННЯ ПРАВИЛ
router.get('/set-rules', isAuthenticated, async (req, res) => {
    // Тут треба обережно, бо це шукає "перший ліпший" девайс. Краще переходити з конкретного девайсу.
    // Але залишимо як є для сумісності
    try {
        const device = await Device.findOne({ where: { UserId: req.user.id } });
        if (!device) return res.redirect('/dashboard/user');
        res.render('set_rules', { deviceId: device.deviceId, rules: device.toJSON(), error: null });
    } catch (error) { res.render('error', { message: 'Помилка.' }); }
});

router.post('/set-rules', isAuthenticated, async (req, res) => {
    const { deviceId, tempMin, tempMax, humidityMin, humidityMax, lightMin, soilMoistureMin, soilMoistureMax } = req.body;
    try {
        const device = await Device.findOne({ where: { UserId: req.user.id, deviceId: deviceId } });
        if (!device) return res.render('set_rules', { deviceId, rules: req.body, error: 'Не знайдено.' });

        await device.update({
            tempMin: parseFloat(tempMin) || 0, tempMax: parseFloat(tempMax) || 100,
            humidityMin: parseFloat(humidityMin) || 0, humidityMax: parseFloat(humidityMax) || 100,
            lightMin: parseInt(lightMin) || 0,
            soilMoistureMin: parseFloat(soilMoistureMin) || 0, soilMoistureMax: parseFloat(soilMoistureMax) || 100
        });
        res.redirect('/dashboard/device/' + device.id); 
    } catch (error) { res.redirect('/dashboard/user'); }
});

// 5. ВИДАЛЕННЯ ПРИСТРОЮ (ВЛАСНИКОМ)
router.post('/device/:id/delete', isAuthenticated, async (req, res) => {
    try {
        const device = await Device.findOne({ where: { id: req.params.id, UserId: req.user.id } });
        if (device) await device.destroy();
        // Повертаємо туди, звідки прийшов (для адміна - в адмінку)
        return req.user.role === 'admin' ? res.redirect('/dashboard/admin') : res.redirect('/dashboard/user');
    } catch (e) { res.redirect('/dashboard/user'); }
});

// 6. API СТАТУСІВ (Для User Dashboard)
router.get('/api/devices-status', isAuthenticated, async (req, res) => {
    try {
        const rawDevices = await Device.findAll({ where: { UserId: req.user.id } });
        const results = await attachStatusToDevices(rawDevices);
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate'); // Заборона кешування
        res.json(results);
    } catch (error) { res.status(500).json({ error: 'Error' }); }
});

router.get('/device/:id/api/latest', isAuthenticated, async (req, res) => {
    try {
        const device = await Device.findOne({ where: { id: req.params.id, UserId: req.user.id } });
        if (!device) return res.status(403).json({ success: false });
        const latestLog = await Log.findOne({ where: { DeviceId: req.params.id }, order: [['timestamp', 'DESC']] });
        
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        if (latestLog) res.json({ success: true, data: latestLog });
        else res.json({ success: false, message: 'No data' });
    } catch (error) { res.status(500).json({ success: false }); }
});


// ==================================================================
// 🛡️ СЕКЦІЯ АДМІНІСТРАТОРА
// ==================================================================

// 1. ГОЛОВНА СТОРІНКА АДМІНА (СТАТИСТИКА)
router.get('/admin', isAuthenticated, isAdmin, async (req, res) => {
    try {
        // Статистика
        const usersCount = await User.count();
        const devicesCount = await Device.count();
        const logsCount = await Log.count();

        // Юзери
        const users = await User.findAll({ attributes: ['id', 'username', 'role', 'createdAt'], order: [['createdAt', 'DESC']] });

        // Всі девайси (для таблиці керування)
        const allDevices = await Device.findAll({ include: [{ model: User, attributes: ['username'] }], order: [['createdAt', 'DESC']] });

        // Мої девайси
        const myRawDevices = await Device.findAll({ where: { UserId: req.user.id } });
        const myDevices = await attachStatusToDevices(myRawDevices);

        res.render('admin_dashboard', {
            username: req.user.username,
            user: req.user, // <--- ВАЖЛИВО: Передаємо об'єкт user для EJS
            stats: { users: usersCount, devices: devicesCount, logs: logsCount },
            users: users,
            devices: allDevices,
            myDevices: myDevices,
            query: req.query 
        });
    } catch (error) {
        console.error("Admin Error:", error);
        res.render('error', { message: 'Помилка адмін-панелі.' });
    }
});

// === НОВЕ: ЗМІНА РОЛІ КОРИСТУВАЧА ===
router.post('/admin/user/:id/role', isAuthenticated, isAdmin, async (req, res) => {
    try {
        if (parseInt(req.params.id) === req.user.id) return res.redirect('/dashboard/admin?error=cannot_change_self');
        
        const user = await User.findByPk(req.params.id);
        if (user) {
            // Перемикач: якщо admin -> user, якщо user -> admin
            const newRole = user.role === 'admin' ? 'user' : 'admin';
            await user.update({ role: newRole });
        }
        res.redirect('/dashboard/admin?success=role_changed');
    } catch (e) { res.redirect('/dashboard/admin?error=failed'); }
});

// === ЗМІНА ПАРОЛЯ ===

// GET /dashboard/change-password - Сторінка зміни пароля
router.get('/change-password', isAuthenticated, (req, res) => {
    res.render('change_password', { 
        user: req.user, 
        error: null, 
        success: null 
    });
});

// POST /dashboard/change-password - Обробка
router.post('/change-password', isAuthenticated, async (req, res) => {
    const { oldPassword, newPassword, confirmPassword } = req.body;
    
    // Нам потрібен bcrypt для перевірки старого пароля
    const bcrypt = require('bcryptjs'); 

    try {
        const user = await User.findByPk(req.user.id);

        // 1. Перевіряємо старий пароль
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.render('change_password', { 
                user: req.user, 
                error: 'Невірний поточний пароль.', 
                success: null 
            });
        }

        // 2. Перевіряємо співпадіння нових паролів
        if (newPassword !== confirmPassword) {
            return res.render('change_password', { 
                user: req.user, 
                error: 'Нові паролі не співпадають.', 
                success: null 
            });
        }

        // 3. Оновлюємо пароль
        // (Хешування відбудеться автоматично в моделі User через хук beforeUpdate)
        user.password = newPassword;
        await user.save();

        res.render('change_password', { 
            user: req.user, 
            error: null, 
            success: true 
        });

    } catch (error) {
        console.error("Помилка зміни пароля:", error);
        res.render('change_password', { 
            user: req.user, 
            error: 'Помилка сервера.', 
            success: null 
        });
    }
});

router.post('/admin/device/:id/unbind', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const device = await Device.findByPk(req.params.id);
        if (device) await device.update({ UserId: null });
        res.redirect('/dashboard/admin?success=device_unbound');
    } catch (e) { res.redirect('/dashboard/admin?error=unbind_failed'); }
});

router.post('/admin/device/:id/delete', isAuthenticated, isAdmin, async (req, res) => {
    try {
        await Device.destroy({ where: { id: req.params.id } });
        res.redirect('/dashboard/admin?success=device_deleted');
    } catch (e) { res.redirect('/dashboard/admin?error=delete_failed'); }
});

router.post('/admin/user/:id/delete', isAuthenticated, isAdmin, async (req, res) => {
    try {
        if (parseInt(req.params.id) === req.user.id) return res.redirect('/dashboard/admin?error=cannot_delete_self');
        await Device.update({ UserId: null }, { where: { UserId: req.params.id } });
        await User.destroy({ where: { id: req.params.id } });
        res.redirect('/dashboard/admin?success=user_deleted');
    } catch (e) { res.redirect('/dashboard/admin?error=delete_user_failed'); }
});

router.post('/admin/clear-logs', isAuthenticated, isAdmin, async (req, res) => {
    try {
        await Log.destroy({ where: {}, truncate: true });
        res.redirect('/dashboard/admin?success=logs_cleared');
    } catch (error) { res.redirect('/dashboard/admin?error=log_clear_failed'); }
});

// API статистики (Виправлено кешування)
router.get('/admin/api/stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const usersCount = await User.count();
        const devicesCount = await Device.count();
        const logsCount = await Log.count();
        
        // Забороняємо кешування, щоб цифри бігали
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.json({ users: usersCount, devices: devicesCount, logs: logsCount });
    } catch (error) { res.status(500).json({ error: 'Error' }); }
});


// === ДОПОМІЖНА ФУНКЦІЯ (Щоб не дублювати код статусу) ===
async function attachStatusToDevices(devicesList) {
    return Promise.all(devicesList.map(async (device) => {
        const devJson = device.toJSON();
        const latestLog = await Log.findOne({
            where: { DeviceId: device.id },
            order: [['timestamp', 'DESC']]
        });
        const TIMEOUT = 15 * 1000;
        const isOnline = latestLog && (new Date() - new Date(latestLog.timestamp) < TIMEOUT);
        devJson.isOnline = isOnline;
        devJson.lastActivity = latestLog ? latestLog.timestamp : null;
        return devJson;
    }));
}

module.exports = router;