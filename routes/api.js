// routes/api.js

const express = require('express');
const router = express.Router();
const { Device, Log } = require('../db'); 
const { Op } = require('sequelize'); // Для складних запитів, якщо знадобиться

// 1. POST /api/send-data - Прийом даних від ESP32 та віддача правил
// Цей маршрут НЕ захищений логіном користувача, але захищений знанням deviceId
router.post('/send-data', async (req, res) => {
    // Деструктуризація даних із тіла POST-запиту
    const { deviceId, temp, humidity, light, soilMoisture } = req.body;

    if (!deviceId) {
        return res.status(400).json({ success: false, error: 'Device ID є обов\'язковим.' });
    }

    try {
        // 1. Знайти пристрій за ID
        const device = await Device.findOne({ where: { deviceId } });

        if (!device) {
            return res.status(404).json({ success: false, error: 'Пристрій не знайдено або не прив\'язано.' });
        }

        // 2. Зберегти нові дані в Log
        await Log.create({
            DeviceId: device.id, // Використовуємо внутрішній FK
            temp: parseFloat(temp),
            humidity: parseFloat(humidity),
            light: parseInt(light),
            soilMoisture: parseFloat(soilMoisture)
            // timestamp додасться автоматично в моделі Log
        });

        // 3. Сформувати відповідь, що містить поточні правила
        // Ці правила ESP32 буде використовувати для прийняття рішень (включити/виключити пристрої)
        const rules = {
            tempMin: device.tempMin,
            tempMax: device.tempMax,
            humidityMin: device.humidityMin,
            humidityMax: device.humidityMax,
            lightMin: device.lightMin,
            soilMoistureMin: device.soilMoistureMin,
            soilMoistureMax: device.soilMoistureMax
        };
        
        // Перевірка, чи не нульові правила (якщо користувач їх ще не встановив)
        if (!rules.tempMin) {
            return res.json({ 
                success: true, 
                message: "Дані прийнято. Правила не встановлені.",
                rules: {} 
            });
        }


        res.json({ 
            success: true, 
            message: "Дані прийнято. Повертаємо правила.",
            rules: rules // Надсилаємо правила назад
        });

    } catch (error) {
        console.error("Помилка прийому даних від ESP32:", error);
        res.status(500).json({ success: false, error: 'Помилка сервера.' });
    }
});


// 2. GET /api/latest-data/:deviceId - Отримання останніх N записів для графіків
router.get('/latest-data/:deviceId', async (req, res) => {
    const { deviceId } = req.params;
    const LIMIT = 20; // Обмежуємо кількість записів для MVP графіків

    try {
        // 1. Знайти внутрішній ID пристрою
        const device = await Device.findOne({ 
            where: { deviceId }, 
            attributes: ['id'] // Нам потрібен лише внутрішній ID
        });

        if (!device) {
            return res.status(404).json({ success: false, error: 'Пристрій не знайдено.' });
        }

        // 2. Отримати останні 20 логів для цього пристрою
        const logs = await Log.findAll({
            where: { DeviceId: device.id },
            order: [['timestamp', 'DESC']], // Сортувати від найновішого до найстарішого
            limit: LIMIT 
        });

        // 3. Отримати найсвіжіший показник
        const latestReading = logs.length > 0 ? logs[0] : null;

        res.json({ 
            success: true, 
            latest: latestReading,
            history: logs.reverse() // Обертаємо для коректного відображення на графіку (від старого до нового)
        });

    } catch (error) {
        console.error("Помилка отримання даних для дашборду:", error);
        res.status(500).json({ success: false, error: 'Помилка сервера.' });
    }
});


module.exports = router;