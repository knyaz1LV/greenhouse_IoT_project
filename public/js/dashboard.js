// public/js/dashboard.js

document.addEventListener('DOMContentLoaded', () => {
    const deviceId = document.getElementById('deviceId').textContent;

    // Ініціалізація контекстів та змінних для ВСІХ графіків
    const tempChartCtx = document.getElementById('tempChart').getContext('2d');
    const humidityChartCtx = document.getElementById('humidityChart').getContext('2d');
    const soilChartCtx = document.getElementById('soilChart').getContext('2d');
    const lightChartCtx = document.getElementById('lightChart').getContext('2d');
    
    let tempChart, humidityChart, soilChart, lightChart;

    function createOrUpdateChart(chartVar, ctx, labels, data, label, color) {
        const config = {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: label,
                    data: data,
                    borderColor: color,
                    tension: 0.1,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        };

        if (chartVar) {
            // Оновлення існуючого графіку
            chartVar.data.labels = labels;
            chartVar.data.datasets[0].data = data;
            chartVar.update();
            return chartVar;
        } else {
            // Створення нового графіку
            return new Chart(ctx, config);
        }
    }

    async function fetchAndUpdateData() {
        if (!deviceId) return;

        try {
            const response = await fetch(`/api/latest-data/${deviceId}`);
            const data = await response.json();

            if (!data.success || !data.history || data.history.length === 0) {
                console.warn('Немає останніх даних або помилка API.');
                return;
            }

            // 1. Оновлення поточних показників
            document.getElementById('current-temp').textContent = parseFloat(data.latest.temp).toFixed(1);
            document.getElementById('current-humidity').textContent = parseFloat(data.latest.humidity).toFixed(1);
            document.getElementById('current-light').textContent = data.latest.light;
            document.getElementById('current-soil').textContent = parseFloat(data.latest.soilMoisture).toFixed(1);

            // 2. Підготовка даних для графіків
            const labels = data.history.map(log => new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            
            const temperatures = data.history.map(log => log.temp);
            const humidities = data.history.map(log => log.humidity);
            const soilMoistures = data.history.map(log => log.soilMoisture);
            const lightLevels = data.history.map(log => log.light);

            // 3. Створення / Оновлення ВСІХ графіків
            tempChart = createOrUpdateChart(tempChart, tempChartCtx, labels, temperatures, 'Температура (°C)', 'rgb(255, 99, 132)');
            humidityChart = createOrUpdateChart(humidityChart, humidityChartCtx, labels, humidities, 'Вологість Повітря (%)', 'rgb(54, 162, 235)');
            soilChart = createOrUpdateChart(soilChart, soilChartCtx, labels, soilMoistures, 'Вологість Ґрунту (%)', 'rgb(75, 192, 192)');
            lightChart = createOrUpdateChart(lightChart, lightChartCtx, labels, lightLevels, 'Освітлення (Люкс)', 'rgb(255, 206, 86)');


        } catch (error) {
            console.error('Помилка при отриманні даних:', error);
        }
    }

    // Перше завантаження та оновлення кожні 5 секунд
    fetchAndUpdateData();
    setInterval(fetchAndUpdateData, 5000); 
});