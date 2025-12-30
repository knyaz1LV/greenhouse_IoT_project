// src/pages/AdminPanel.jsx
import { useEffect, useState } from 'react';
import { Container, Table, Button, Badge, Tab, Tabs, Alert, Row, Col, Card } from 'react-bootstrap';
import api from '../api/axiosConfig';
import MyNavbar from '../components/MyNavbar';

const AdminPanel = () => {
    const [stats, setStats] = useState({ users: 0, devices: 0, logs: 0 });
    const [users, setUsers] = useState([]);
    const [devices, setDevices] = useState([]);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Отримуємо поточного користувача, щоб приховати кнопки для себе
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const [s, u, d] = await Promise.all([
                api.get('/api/admin/stats'),
                api.get('/api/admin/users'),
                api.get('/api/admin/devices')
            ]);
            setStats(s.data);
            setUsers(u.data);
            setDevices(d.data);
        } catch (err) {
            console.error(err);
        }
    };

    const changeRole = async (userId) => {
        if(!window.confirm('Змінити роль користувача?')) return;
        try {
            await api.put(`/api/admin/user/${userId}/role`);
            setSuccessMsg('Роль змінено');
            fetchData();
        } catch (e) { setError('Помилка зміни ролі'); }
    };

    const deleteUser = async (userId) => {
        if(!window.confirm('Видалити користувача? Це відв\'яже його пристрої.')) return;
        try {
            await api.delete(`/api/admin/user/${userId}`);
            setSuccessMsg('Користувача видалено');
            fetchData();
        } catch (e) { setError('Помилка видалення'); }
    };

    const unbindDevice = async (deviceId) => {
        if(!window.confirm('Зробити пристрій "нічийним"?')) return;
        try {
            await api.put(`/api/admin/device/${deviceId}/unbind`);
            setSuccessMsg('Пристрій відв\'язано');
            fetchData();
        } catch (e) { setError('Помилка'); }
    };

    const deleteDevice = async (deviceId) => {
        if(!window.confirm('Повністю видалити пристрій з бази?')) return;
        try {
            await api.delete(`/api/admin/device/${deviceId}`);
            setSuccessMsg('Пристрій видалено');
            fetchData();
        } catch (e) { setError('Помилка'); }
    };

    const clearLogs = async () => {
        if(!window.confirm('УВАГА: Це видалить ВСЮ історію показників. Продовжити?')) return;
        try {
            await api.post('/api/admin/clear-logs');
            setSuccessMsg('Логи очищено');
            fetchData();
        } catch (e) { setError('Помилка'); }
    };

    return (
        <>
            <MyNavbar />
            <Container className="mb-5">
                <h2 className="fw-bold mb-4">Адміністративна Панель</h2>
                
                {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
                {successMsg && <Alert variant="success" onClose={() => setSuccessMsg('')} dismissible>{successMsg}</Alert>}

                {/* Статистика */}
                <Row className="mb-4 g-3">
                    <Col md={4}>
                        <div className="p-4 bg-white shadow-sm rounded border text-center">
                            <h2 className="text-primary fw-bold mb-0">{stats.users}</h2>
                            <span className="text-muted small text-uppercase fw-bold">Користувачів</span>
                        </div>
                    </Col>
                    <Col md={4}>
                        <div className="p-4 bg-white shadow-sm rounded border text-center">
                            <h2 className="text-success fw-bold mb-0">{stats.devices}</h2>
                            <span className="text-muted small text-uppercase fw-bold">Пристроїв</span>
                        </div>
                    </Col>
                    <Col md={4}>
                        <div className="p-4 bg-white shadow-sm rounded border text-center">
                            <h2 className="text-warning fw-bold mb-0">{stats.logs}</h2>
                            <span className="text-muted small text-uppercase fw-bold">Записів Логів</span>
                        </div>
                    </Col>
                </Row>

                {/* Вкладки */}
                <div className="custom-tabs-container">
                    <Tabs defaultActiveKey="devices" className="mb-3 border-bottom-0">
                        
                        <Tab eventKey="devices" title="Всі Пристрої">
                            <div className="bg-white p-0 rounded shadow-sm border overflow-hidden">
                                <Table hover responsive className="mb-0 align-middle">
                                    <thead className="bg-light">
                                        <tr>
                                            <th className="py-3 ps-4">ID Пристрою</th>
                                            <th>Власник</th>
                                            <th>ID системи</th>
                                            <th className="text-end pe-4">Дії</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {devices.map(d => (
                                            <tr key={d.id}>
                                                <td className="ps-4 fw-bold font-monospace text-primary">{d.deviceId}</td>
                                                <td>
                                                    {d.User ? (
                                                        <Badge bg="success" className="px-3 py-2 rounded-pill">
                                                            <i className="bi bi-person-fill me-1"></i>
                                                            {d.User.username}
                                                        </Badge>
                                                    ) : (
                                                        <Badge bg="secondary" className="px-3 py-2 rounded-pill">Вільний</Badge>
                                                    )}
                                                </td>
                                                <td className="text-muted">#{d.id}</td>
                                                <td className="text-end pe-4">
                                                    <div className="d-flex gap-2 justify-content-end">
                                                        {d.User && (
                                                            <Button size="sm" variant="outline-warning" onClick={() => unbindDevice(d.id)} title="Відв'язати">
                                                                <i className="bi bi-link-45deg"></i>
                                                            </Button>
                                                        )}
                                                        <Button size="sm" variant="outline-danger" onClick={() => deleteDevice(d.id)} title="Видалити">
                                                            <i className="bi bi-trash"></i>
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        </Tab>

                        <Tab eventKey="users" title="Користувачі">
                            <div className="bg-white p-0 rounded shadow-sm border overflow-hidden">
                                <Table hover responsive className="mb-0 align-middle">
                                    <thead className="bg-light">
                                        <tr>
                                            <th className="py-3 ps-4">ID</th>
                                            <th>Логін</th>
                                            <th>Роль</th>
                                            <th className="text-end pe-4">Дії</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u.id}>
                                                <td className="ps-4 text-muted">#{u.id}</td>
                                                <td className="fw-bold">{u.username}</td>
                                                <td>
                                                    {u.role === 'admin' 
                                                        ? <Badge bg="danger" className="rounded-pill px-3">Admin</Badge> 
                                                        : <Badge bg="primary" className="rounded-pill px-3">User</Badge>
                                                    }
                                                </td>
                                                <td className="text-end pe-4">
                                                    {/* ПЕРЕВІРКА: Якщо це поточний адмін - ховаємо кнопки */}
                                                    {u.id === currentUser.id ? (
                                                        <span className="text-muted small fst-italic">Це ви</span>
                                                    ) : (
                                                        <div className="d-flex gap-2 justify-content-end">
                                                            <Button 
                                                                size="sm" 
                                                                variant="outline-secondary"
                                                                onClick={() => changeRole(u.id)}
                                                            >
                                                                {u.role === 'admin' ? 'Зробити Юзером' : 'Зробити Адміном'}
                                                            </Button>
                                                            
                                                            <Button size="sm" variant="danger" onClick={() => deleteUser(u.id)}>
                                                                <i className="bi bi-trash"></i>
                                                            </Button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        </Tab>
                        
                        <Tab eventKey="system" title="Система">
                             <div className="p-4 bg-white border rounded shadow-sm">
                                <h5 className="text-danger fw-bold"><i className="bi bi-exclamation-triangle"></i> Небезпечна зона</h5>
                                <div className="d-flex justify-content-between align-items-center mt-3 p-3 bg-light rounded border">
                                    <div>
                                        <strong>Очищення історії логів</strong>
                                        <div className="text-muted small">Видаляє всі записи з бази даних безповоротно</div>
                                    </div>
                                    <Button variant="danger" onClick={clearLogs}>Очистити все</Button>
                                </div>
                             </div>
                        </Tab>
                    </Tabs>
                </div>
            </Container>

            {/* Стилі для вкладок адмінки */}
            <style>{`
                .nav-tabs .nav-link { color: #495057; border: none; padding: 10px 20px; font-weight: 500; }
                .nav-tabs .nav-link.active { color: #0d6efd; background: transparent; border-bottom: 2px solid #0d6efd; font-weight: bold; }
                .nav-tabs .nav-link.text-danger.active { color: #dc3545 !important; border-bottom-color: #dc3545; }
            `}</style>
        </>
    );
};

export default AdminPanel;