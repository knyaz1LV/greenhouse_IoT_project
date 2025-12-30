// src/pages/Register.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Паролі не співпадають');
            return;
        }

        try {
            const response = await api.post('/register', formData);
            if (response.data.success) {
                alert('Реєстрація успішна! Тепер увійдіть.');
                navigate('/login');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Помилка реєстрації');
        }
    };

    return (
        <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
            <Card style={{ maxWidth: '400px', width: '100%' }} className="auth-card">
                <div className="text-center mb-4">
                    <div className="auth-logo mb-2">
                        <i className="bi bi-flower1 text-success me-2"></i>GreenHouse<span>IoT</span>
                    </div>
                    <p className="text-muted">Створіть новий акаунт</p>
                </div>
                
                {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label className="small fw-bold text-muted">Email адреса</Form.Label>
                        <Form.Control 
                            type="email" 
                            name="email"
                            placeholder="name@example.com" 
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label className="small fw-bold text-muted">Логін (Username)</Form.Label>
                        <Form.Control 
                            type="text" 
                            name="username"
                            placeholder="Введіть логін" 
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label className="small fw-bold text-muted">Пароль</Form.Label>
                        <Form.Control 
                            type="password" 
                            name="password"
                            placeholder="Придумайте пароль" 
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                        <Form.Text className="text-muted small">
                            Пароль має бути надійним
                        </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label className="small fw-bold text-muted">Підтвердіть пароль</Form.Label>
                        <Form.Control 
                            type="password" 
                            name="confirmPassword"
                            placeholder="Повторіть пароль" 
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </Form.Group>

                    {/* ТУТ БУЛА ЗМІНА: Додано variant="success" */}
                    <Button variant="success" type="submit" className="btn-auth mb-3">
                        Створити акаунт
                    </Button>

                    <div className="text-center">
                        <small className="text-muted">Вже є акаунт? </small>
                        <Link to="/login" className="text-success fw-bold text-decoration-none">
                            Увійти
                        </Link>
                    </div>

                    <div className="text-center mt-4">
                        <Link to="/" className="text-muted small text-decoration-none">
                            &larr; На головну
                        </Link>
                    </div>
                </Form>
            </Card>
        </Container>
    );
};

export default Register;