// src/pages/DeviceDetails.jsx
import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Spinner, Table, Tab, Tabs, Form, Alert, InputGroup, Modal } from 'react-bootstrap';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import api from '../api/axiosConfig';
import MyNavbar from '../components/MyNavbar';
import { io } from 'socket.io-client';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const DeviceDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [device, setDevice] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('charts');
    
    const [rules, setRules] = useState({});
    const [ruleStatus, setRuleStatus] = useState({ msg: '', type: '' });
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    
    const [chartData, setChartData] = useState({ labels: [], logs: [] });
    const socketRef = useRef();

    useEffect(() => {
        fetchData();
        socketRef.current = io('http://localhost:3000');
        socketRef.current.on(`device_update_${id}`, (message) => {
            setLogs(prev => {
                const newLogs = [message.data, ...prev].slice(0, 50);
                updateCharts(newLogs.slice().reverse());
                return newLogs;
            });
        });
        return () => socketRef.current?.disconnect();
    }, [id]);

    const fetchData = async () => {
        try {
            const res = await api.get(`/api/device/${id}`);
            setDevice(res.data.device);
            setRules(res.data.device);
            setLogs(res.data.logs);
            updateCharts(res.data.logs.slice().reverse());
        } catch (error) {
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const updateCharts = (sortedLogs) => {
        const labels = sortedLogs.map(l => new Date(l.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}));
        setChartData({ labels, logs: sortedLogs });
    };

    const handleRuleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/api/device/${id}/rules`, rules);
            setRuleStatus({ msg: 'Правила успішно збережено!', type: 'success' });
            setTimeout(() => setRuleStatus({ msg: '', type: '' }), 3000);
        } catch (err) {
            setRuleStatus({ msg: 'Помилка збереження', type: 'danger' });
        }
    };

    const handleDeleteDevice = async () => {
        try {
            await api.delete(`/api/device/${id}`);
            navigate('/dashboard');
        } catch (e) { alert('Помилка видалення'); }
    };

    const createChartData = (label, dataKey, color) => ({
        labels: chartData.labels,
        datasets: [{
            label: label,
            data: chartData.logs?.map(l => l[dataKey]) || [],
            borderColor: color,
            backgroundColor: color + '10', // Більш прозора заливка
            fill: true,
            tension: 0.4,
            pointRadius: 0, // Приховуємо точки для чистоти, як на скріні
            pointHoverRadius: 4
        }]
    });

    const chartOptions = {
        responsive: true,
        plugins: { legend: { display: true, position: 'top', align: 'end', labels: { boxWidth: 10 } } },
        scales: { 
            x: { grid: { display: false }, ticks: { maxTicksLimit: 10, maxRotation: 45, minRotation: 45 } },
            y: { grid: { color: '#f3f3f3' } }
        },
        interaction: { mode: 'index', intersect: false },
        animation: { duration: 0 }
    };

    if (loading) return <div className="text-center mt-5"><Spinner animation="border" variant="success" /></div>;
    const latest = logs.length > 0 ? logs[0] : {};

    return (
        <>
            <MyNavbar />
            <Container className="mb-5">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div className="d-flex align-items-center">
                        <Button variant="light" className="me-3 border bg-white" onClick={() => navigate('/dashboard')}>
                            <i className="bi bi-arrow-left"></i>
                        </Button>
                        <div>
                            <h2 className="fw-bold mb-0">{device?.deviceId}</h2>
                            <small className="text-muted">ID: {device?.id}</small>
                        </div>
                    </div>
                    <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
                        <i className="bi bi-trash me-1"></i> Delete Device
                    </Button>
                </div>

                {/* SENSORS */}
                <Row className="g-4 mb-5">
                    {[
                        { icon: 'thermometer-half', color: '#ff6b6b', label: 'Temperature', val: latest.temp, unit: '°C' },
                        { icon: 'droplet-fill', color: '#4dabf7', label: 'Air Humidity', val: latest.humidity, unit: '%' },
                        { icon: 'flower2', color: '#20c997', label: 'Soil Moisture', val: latest.soilMoisture, unit: '%' },
                        { icon: 'sun-fill', color: '#fcc419', label: 'Light Level', val: latest.light, unit: 'lux' }
                    ].map((item, idx) => (
                        <Col md={3} sm={6} key={idx}>
                            <Card className="h-100 border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                <Card.Body>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '8px', 
                                        backgroundColor: item.color, color: 'white',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px'
                                    }}>
                                        <i className={`bi bi-${item.icon} fs-5`}></i>
                                    </div>
                                    <div className="text-muted small">{item.label}</div>
                                    <div className="fw-bold text-dark" style={{ fontSize: '2rem' }}>
                                        {item.val !== undefined ? item.val.toFixed(1) : '--'} 
                                        <small className="fs-6 text-muted ms-1">{item.unit}</small>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>

                {/* TABS */}
                <div className="custom-tabs-container mb-4">
                    <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="border-bottom-0">
                        <Tab eventKey="charts" title="Charts" />
                        <Tab eventKey="rules" title="Control Rules" />
                        <Tab eventKey="logs" title="Logs" />
                    </Tabs>
                </div>

                {activeTab === 'charts' && (
                    <Row className="g-4">
                        <Col md={6}><Card className="p-3 shadow-sm border-0"><Line options={chartOptions} data={createChartData('Temperature (°C)', 'temp', '#ff6b6b')} /></Card></Col>
                        <Col md={6}><Card className="p-3 shadow-sm border-0"><Line options={chartOptions} data={createChartData('Air Humidity (%)', 'humidity', '#4dabf7')} /></Card></Col>
                        <Col md={6}><Card className="p-3 shadow-sm border-0"><Line options={chartOptions} data={createChartData('Soil Moisture (%)', 'soilMoisture', '#20c997')} /></Card></Col>
                        <Col md={6}><Card className="p-3 shadow-sm border-0"><Line options={chartOptions} data={createChartData('Light Level (lux)', 'light', '#fcc419')} /></Card></Col>
                    </Row>
                )}

                {activeTab === 'rules' && (
                   <Card className="shadow-sm border-0">
                       <Card.Header className="bg-white py-3 border-bottom">
                           <h6 className="mb-0 fw-bold text-success"><i className="bi bi-sliders me-2"></i>Налаштування Автоматизації</h6>
                       </Card.Header>
                       <Card.Body className="p-4">
                           <p className="text-muted small mb-4">Встановіть межі показників. Якщо значення вийде за ці межі, система надішле сповіщення або виконає дію.</p>
                           {ruleStatus.msg && <Alert variant={ruleStatus.type}>{ruleStatus.msg}</Alert>}
                           
                           <Form onSubmit={handleRuleSubmit}>
                               {/* Рядок Температури */}
                               <Row className="mb-4 align-items-center">
                                   <Col md={3}><Form.Label className="fw-bold mb-0"><i className="bi bi-thermometer-half text-danger me-2"></i> Температура (°C)</Form.Label></Col>
                                   <Col md={4}>
                                       <InputGroup>
                                           <InputGroup.Text className="bg-light text-muted small">Min</InputGroup.Text>
                                           <Form.Control type="number" step="0.1" value={rules.tempMin} onChange={e => setRules({...rules, tempMin: e.target.value})} />
                                       </InputGroup>
                                   </Col>
                                   <Col md={4} className="mt-2 mt-md-0">
                                       <InputGroup>
                                           <InputGroup.Text className="bg-light text-muted small">Max</InputGroup.Text>
                                           <Form.Control type="number" step="0.1" value={rules.tempMax} onChange={e => setRules({...rules, tempMax: e.target.value})} />
                                       </InputGroup>
                                   </Col>
                               </Row>

                               {/* Рядок Вологості */}
                               <Row className="mb-4 align-items-center">
                                   <Col md={3}><Form.Label className="fw-bold mb-0"><i className="bi bi-droplet-fill text-primary me-2"></i> Вологість (%)</Form.Label></Col>
                                   <Col md={4}>
                                       <InputGroup>
                                            <InputGroup.Text className="bg-light text-muted small">Min</InputGroup.Text>
                                            <Form.Control type="number" step="1" value={rules.humidityMin} onChange={e => setRules({...rules, humidityMin: e.target.value})} />
                                       </InputGroup>
                                   </Col>
                                   <Col md={4} className="mt-2 mt-md-0">
                                       <InputGroup>
                                            <InputGroup.Text className="bg-light text-muted small">Max</InputGroup.Text>
                                            <Form.Control type="number" step="1" value={rules.humidityMax} onChange={e => setRules({...rules, humidityMax: e.target.value})} />
                                       </InputGroup>
                                   </Col>
                               </Row>

                               {/* Рядок Грунту */}
                               <Row className="mb-4 align-items-center">
                                   <Col md={3}><Form.Label className="fw-bold mb-0"><i className="bi bi-flower2 text-success me-2"></i> Вологість Ґрунту (%)</Form.Label></Col>
                                   <Col md={4}>
                                       <InputGroup>
                                            <InputGroup.Text className="bg-light text-muted small">Min</InputGroup.Text>
                                            <Form.Control type="number" step="1" value={rules.soilMoistureMin} onChange={e => setRules({...rules, soilMoistureMin: e.target.value})} />
                                       </InputGroup>
                                   </Col>
                                   <Col md={4} className="mt-2 mt-md-0">
                                       <InputGroup>
                                            <InputGroup.Text className="bg-light text-muted small">Max</InputGroup.Text>
                                            <Form.Control type="number" step="1" value={rules.soilMoistureMax} onChange={e => setRules({...rules, soilMoistureMax: e.target.value})} />
                                       </InputGroup>
                                   </Col>
                               </Row>

                               {/* Рядок Світла */}
                               <Row className="mb-4 align-items-center">
                                   <Col md={3}><Form.Label className="fw-bold mb-0"><i className="bi bi-sun-fill text-warning me-2"></i> Освітлення (lux)</Form.Label></Col>
                                   <Col md={4}>
                                       <InputGroup>
                                            <InputGroup.Text className="bg-light text-muted small">Min</InputGroup.Text>
                                            <Form.Control type="number" step="10" value={rules.lightMin} onChange={e => setRules({...rules, lightMin: e.target.value})} />
                                       </InputGroup>
                                   </Col>
                               </Row>

                               <div className="d-flex justify-content-end mt-4">
                                   <Button type="submit" variant="success" className="px-4"><i className="bi bi-save me-1"></i> Зберегти Правила</Button>
                               </div>
                           </Form>
                       </Card.Body>
                   </Card>
                )}

                {activeTab === 'logs' && (
                    <Card className="shadow-sm border-0">
                        <Table hover responsive className="mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="py-3 ps-4">Time</th>
                                    <th className="py-3">Temp</th>
                                    <th className="py-3">Humidity</th>
                                    <th className="py-3">Soil</th>
                                    <th className="py-3">Light</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log, idx) => (
                                    <tr key={idx}>
                                        <td className="ps-4 text-muted">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td>{log.temp} °C</td>
                                        <td>{log.humidity} %</td>
                                        <td>{log.soilMoisture} %</td>
                                        <td>{log.light} lux</td>
                                    </tr>
                                ))}
                                {logs.length === 0 && <tr><td colSpan="5" className="text-center py-4">Немає даних</td></tr>}
                            </tbody>
                        </Table>
                    </Card>
                )}
            </Container>

            {/* Модальне вікно видалення */}
            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
                <Modal.Header closeButton className="border-0"><Modal.Title className="text-danger fw-bold"><i className="bi bi-exclamation-triangle-fill me-2"></i>Delete Device?</Modal.Title></Modal.Header>
                <Modal.Body><p>Are you sure you want to delete <strong>{device?.deviceId}</strong>? All history will be lost.</p></Modal.Body>
                <Modal.Footer className="border-0 bg-light">
                    <Button variant="light" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
                    <Button variant="danger" onClick={handleDeleteDevice}>Delete</Button>
                </Modal.Footer>
            </Modal>

            {/* Додаткові стилі для вкладок (щоб були як кнопки) */}
            <style>{`
                .nav-tabs .nav-link {
                    color: #495057;
                    border: none;
                    font-weight: 500;
                    padding: 10px 20px;
                    margin-right: 5px;
                }
                .nav-tabs .nav-link.active {
                    color: #198754;
                    background-color: white;
                    border-bottom: 2px solid #198754;
                    font-weight: bold;
                }
                .input-group-text {
                    font-size: 0.9rem;
                    border-right: 0;
                }
                .form-control {
                    border-left: 0;
                }
                .form-control:focus {
                    box-shadow: none;
                    border-color: #ced4da;
                }
                /* Фокус для групи */
                .input-group:focus-within .input-group-text, 
                .input-group:focus-within .form-control {
                    border-color: #198754;
                }
            `}</style>
        </>
    );
};

export default DeviceDetails;