// src/pages/Dashboard.jsx
import { useEffect, useState, useCallback } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Button, Form, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import MyNavbar from '../components/MyNavbar';
import AddDeviceModal from '../components/AddDeviceModal';
import { io } from 'socket.io-client';

const Dashboard = () => {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    
    // 1. ДОДАЛИ СТАН ДЛЯ ПОШУКУ
    const [searchTerm, setSearchTerm] = useState('');

    const fetchDevices = useCallback(async () => {
        try {
            const res = await api.get('/api/devices');
            setDevices(res.data);
        } catch (error) {
            console.error("Помилка:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDevices();
        const socket = io('http://localhost:3000');
        socket.on('status_update', (data) => {
            setDevices(currentDevices => 
                currentDevices.map(d => 
                    d.id === data.id 
                        ? { ...d, isOnline: data.isOnline, lastActivity: data.lastActivity } 
                        : d
                )
            );
        });
        return () => socket.disconnect();
    }, [fetchDevices]);

    // 2. ЛОГІКА ФІЛЬТРАЦІЇ
    // Шукаємо або по назві (deviceId), або по цифровому ID
    const filteredDevices = devices.filter(device => 
        device.deviceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.id.toString().includes(searchTerm)
    );

    const timeAgo = (dateString) => {
        if (!dateString) return "Never";
        const diff = (new Date() - new Date(dateString)) / 1000;
        if (diff < 60) return "Just now";
        if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
        return new Date(dateString).toLocaleDateString();
    };

    if (loading) return <div className="text-center mt-5"><Spinner animation="border" variant="success" /></div>;

    return (
        <>
            <MyNavbar />
            <Container className="mb-5">
                {/* ЗАГОЛОВОК + КНОПКА */}
                <div className="d-flex justify-content-between align-items-end mb-4">
                    <div>
                        <h2 className="fw-bold mb-1">My Devices</h2>
                        <p className="text-muted mb-0">Керуйте та моніторте ваші контролери теплиці</p>
                    </div>
                    <Button variant="success" onClick={() => setShowModal(true)} className="fw-bold px-3">
                        <i className="bi bi-plus-lg me-1"></i> Add Device
                    </Button>
                </div>

                {/* 3. ОНОВЛЕНИЙ ПОШУК (Робочий) */}
                <div className="mb-4" style={{ maxWidth: '400px' }}>
                    <InputGroup>
                        <InputGroup.Text className="bg-white border-end-0 text-muted">
                            <i className="bi bi-search"></i>
                        </InputGroup.Text>
                        <Form.Control 
                            placeholder="Search devices..." 
                            className="border-start-0 ps-0 shadow-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </InputGroup>
                </div>

                {/* СІТКА КАРТОК (Використовуємо filteredDevices замість devices) */}
                <Row xs={1} md={2} lg={4} className="g-4">
                    {filteredDevices.map(device => (
                        <Col key={device.id}>
                            <Link to={`/device/${device.id}`} className="text-decoration-none">
                                <Card className="h-100 shadow-sm border-0 device-card">
                                    <Card.Body>
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <div className="icon-box">
                                                <i className="bi bi-cpu"></i>
                                            </div>
                                            <div className="small text-muted">
                                                <span className={`status-dot ${device.isOnline ? 'status-online' : 'status-offline'}`}></span>
                                                {device.isOnline ? ' Online' : ' Offline'}
                                            </div>
                                        </div>
                                        
                                        <h5 className="fw-bold text-dark mb-1">{device.deviceId}</h5>
                                        <div className="text-muted small mb-3">ID: {device.id}</div>

                                        <div className="border-top pt-3 d-flex justify-content-between text-muted small">
                                            <span>
                                                <i className="bi bi-clock me-1"></i> 
                                                {timeAgo(device.lastActivity)}
                                            </span>
                                            <i className="bi bi-chevron-right"></i>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Link>
                        </Col>
                    ))}
                </Row>

                {filteredDevices.length === 0 && (
                    <div className="text-center text-muted py-5">
                        <i className="bi bi-search" style={{ fontSize: '3rem', opacity: 0.5 }}></i>
                        <h5 className="mt-3">Нічого не знайдено</h5>
                        {devices.length === 0 && <p>Натисніть "Add Device", щоб підключити ваш перший контролер.</p>}
                    </div>
                )}
            </Container>

            <AddDeviceModal 
                show={showModal} 
                handleClose={() => setShowModal(false)} 
                onDeviceAdded={fetchDevices} 
            />
        </>
    );
};

export default Dashboard;