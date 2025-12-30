// src/pages/ChangePassword.jsx
import { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import api from '../api/axiosConfig';
import MyNavbar from '../components/MyNavbar';

const ChangePassword = () => {
    const [formData, setFormData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [status, setStatus] = useState({ type: '', msg: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', msg: '' });

        if (formData.newPassword !== formData.confirmPassword) {
            setStatus({ type: 'danger', msg: 'Нові паролі не співпадають' });
            return;
        }

        try {
            await api.put('/api/user/password', {
                oldPassword: formData.oldPassword,
                newPassword: formData.newPassword
            });
            setStatus({ type: 'success', msg: 'Пароль успішно змінено!' });
            setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setStatus({ type: 'danger', msg: err.response?.data?.error || 'Помилка сервера' });
        }
    };

    return (
        <>
            <MyNavbar />
            <Container className="d-flex justify-content-center mt-5">
                {/* Додав клас auth-card для красивого вигляду */}
                <Card style={{ maxWidth: '500px', width: '100%' }} className="auth-card p-4">
                    <h4 className="fw-bold mb-4 text-center text-dark">Зміна пароля</h4>
                    
                    {status.msg && <Alert variant={status.type} className="small">{status.msg}</Alert>}

                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label className="small fw-bold text-muted">Поточний пароль</Form.Label>
                            <Form.Control 
                                type="password" 
                                name="oldPassword"
                                value={formData.oldPassword}
                                onChange={handleChange}
                                required 
                            />
                        </Form.Group>

                        <hr className="my-4 text-muted" />

                        <Form.Group className="mb-3">
                            <Form.Label className="small fw-bold text-muted">Новий пароль</Form.Label>
                            <Form.Control 
                                type="password" 
                                name="newPassword"
                                value={formData.newPassword}
                                onChange={handleChange}
                                required 
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label className="small fw-bold text-muted">Підтвердити новий пароль</Form.Label>
                            <Form.Control 
                                type="password" 
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required 
                            />
                        </Form.Group>

                        {/* ТУТ БУЛА ЗМІНА: variant="success" */}
                        <Button variant="success" type="submit" className="w-100 fw-bold">
                            Зберегти
                        </Button>
                    </Form>
                </Card>
            </Container>
        </>
    );
};

export default ChangePassword;