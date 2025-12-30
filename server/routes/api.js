// server/routes/api.js (ПОВНА ВЕРСІЯ ДЛЯ REACT)
const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth'); 
const { Device, User, Log } = require('../db');
const Sequelize = require('sequelize'); 

// ==========================================
// 📡 IOT ENDPOINT
// ==========================================
router.post('/log', async (req, res) => {
    try {
        console.log('📡 Data from ESP32:', req.body);
        const { deviceId, temp, humidity, light, soilMoisture } = req.body;

        const device = await Device.findOne({ where: { deviceId } });
        if (!device) return res.status(404).json({ error: 'Device not found' });

        const newLog = await Log.create({
            DeviceId: device.id,
            temp: parseFloat(temp),
            humidity: parseFloat(humidity),
            light: parseInt(light),
            soilMoisture: parseFloat(soilMoisture)
        });

        // WebSockets
        if (req.io) {
            req.io.emit(`device_update_${device.id}`, { deviceId: device.deviceId, data: newLog });
            req.io.emit('status_update', { id: device.id, isOnline: true, lastActivity: newLog.timestamp });
        }
        res.json({ success: true });
    } catch (error) {
        console.error("Log Error:", error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==========================================
// 👤 USER API
// ==========================================

// 1. Отримати список пристроїв (своїх)
router.get('/devices', isAuthenticated, async (req, res) => {
    try {
        const devices = await Device.findAll({ where: { UserId: req.user.id } });
        const result = await attachStatus(devices);
        res.json(result);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// 2. Деталі одного пристрою
router.get('/device/:id', isAuthenticated, async (req, res) => {
    try {
        const device = await Device.findOne({ where: { id: req.params.id, UserId: req.user.id } });
        if (!device) return res.status(404).json({ error: 'Not found' });
        const logs = await Log.findAll({ where: { DeviceId: device.id }, order: [['timestamp', 'DESC']], limit: 50 });
        res.json({ device, logs });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
// 2.1. Оновити правила (Set Rules)
router.put('/device/:id/rules', isAuthenticated, async (req, res) => {
    try {
        const { 
            tempMin, tempMax, 
            humidityMin, humidityMax, 
            soilMoistureMin, soilMoistureMax, 
            lightMin 
        } = req.body;

        const device = await Device.findOne({ 
            where: { id: req.params.id, UserId: req.user.id } 
        });

        if (!device) return res.status(404).json({ error: 'Device not found' });

        await device.update({
            tempMin: parseFloat(tempMin) || 0,
            tempMax: parseFloat(tempMax) || 100,
            humidityMin: parseFloat(humidityMin) || 0,
            humidityMax: parseFloat(humidityMax) || 100,
            soilMoistureMin: parseFloat(soilMoistureMin) || 0,
            soilMoistureMax: parseFloat(soilMoistureMax) || 100,
            lightMin: parseInt(lightMin) || 0
        });

        res.json({ success: true, message: 'Правила збережено' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
});

// 3. Додати пристрій
router.post('/devices', isAuthenticated, async (req, res) => {
    try {
        const { deviceId } = req.body;
        if (!deviceId) return res.status(400).json({ error: 'ID required' });

        const existing = await Device.findOne({ where: { deviceId } });

        if (existing) {
            if (existing.UserId) {
                if (existing.UserId !== req.user.id) return res.status(409).json({ error: 'Device taken' });
            } else {
                await existing.update({ UserId: req.user.id });
            }
        } else {
            await Device.create({ 
                deviceId, UserId: req.user.id,
                tempMin: 0, tempMax: 50, humidityMin: 0, humidityMax: 100, 
                soilMoistureMin: 0, soilMoistureMax: 100, lightMin: 0
            });
        }
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ==========================================
// 🛡️ ADMIN API (Повна реалізація)
// ==========================================

// Статистика
router.get('/admin/stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const users = await User.count();
        const devices = await Device.count();
        const logs = await Log.count();
        res.json({ users, devices, logs });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Всі користувачі
router.get('/admin/users', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const users = await User.findAll({ attributes: { exclude: ['password'] } });
        res.json(users);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Всі пристрої (з власниками)
router.get('/admin/devices', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const devices = await Device.findAll({ include: [{ model: User, attributes: ['username'] }] });
        res.json(devices);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// === ДІЇ АДМІНА ===

// Змінити роль (Admin <-> User)
router.put('/admin/user/:id/role', isAuthenticated, isAdmin, async (req, res) => {
    try {
        if (parseInt(req.params.id) === req.user.id) return res.status(400).json({ error: 'Cannot change self' });
        const user = await User.findByPk(req.params.id);
        const newRole = user.role === 'admin' ? 'user' : 'admin';
        await user.update({ role: newRole });
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Видалити юзера
router.delete('/admin/user/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
        if (parseInt(req.params.id) === req.user.id) return res.status(400).json({ error: 'Cannot delete self' });
        // Відв'язуємо девайси перед видаленням
        await Device.update({ UserId: null }, { where: { UserId: req.params.id } });
        await User.destroy({ where: { id: req.params.id } });
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Відв'язати девайс (Unbind)
router.put('/admin/device/:id/unbind', isAuthenticated, isAdmin, async (req, res) => {
    try {
        await Device.update({ UserId: null }, { where: { id: req.params.id } });
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Видалити девайс повністю
router.delete('/admin/device/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
        await Device.destroy({ where: { id: req.params.id } });
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Очистити логи
router.post('/admin/clear-logs', isAuthenticated, isAdmin, async (req, res) => {
    try {
        await Log.destroy({ where: {}, truncate: true });
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Допоміжна функція статусу
async function attachStatus(devices) {
    return Promise.all(devices.map(async (d) => {
        const lastLog = await Log.findOne({ where: { DeviceId: d.id }, order: [['timestamp', 'DESC']] });
        const isOnline = lastLog && (new Date() - new Date(lastLog.timestamp) < 15000);
        return { ...d.toJSON(), isOnline, lastActivity: lastLog ? lastLog.timestamp : null };
    }));
}

// ЗМІНА ПАРОЛЯ
router.put('/user/password', isAuthenticated, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const bcrypt = require('bcryptjs');
        
        const user = await User.findByPk(req.user.id);
        
        // 1. Перевірка старого пароля
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Невірний поточний пароль' });
        }

        user.password = newPassword;
        await user.save();

        res.json({ success: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Помилка зміни пароля' });
    }
});

module.exports = router;

module.exports = router;