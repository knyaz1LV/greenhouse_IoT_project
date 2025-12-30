// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';

const Login = () => {
    const [loginInput, setLoginInput] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/login', { loginInput, password });
            if (response.data.success) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                navigate(response.data.user.role === 'admin' ? '/admin' : '/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Помилка входу');
        }
    };

    return (
        <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
            <Card style={{ maxWidth: '400px', width: '100%' }} className="auth-card">
                <div className="text-center mb-4">
                    <div className="auth-logo mb-2">
                        <i className="bi bi-flower1 text-success me-2"></i>GreenHouse<span>IoT</span>
                    </div>
                    <p className="text-muted">Увійдіть у свій кабінет</p>
                </div>
                
                {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label className="small fw-bold text-muted">Логін або Email</Form.Label>
                        <Form.Control 
                            type="text" 
                            placeholder="Введіть логін або пошту" 
                            value={loginInput}
                            onChange={(e) => setLoginInput(e.target.value)}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label className="small fw-bold text-muted">Пароль</Form.Label>
                        <Form.Control 
                            type="password" 
                            placeholder="Ваш пароль" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* ТУТ БУЛА ЗМІНА: Додано variant="success" */}
                    <Button variant="success" type="submit" className="btn-auth mb-3">
                        Увійти
                    </Button>

                    <div className="text-center">
                        <small className="text-muted">Немає акаунту? </small>
                        <Link to="/register" className="text-success fw-bold text-decoration-none">
                            Зареєструватися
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

export default Login;