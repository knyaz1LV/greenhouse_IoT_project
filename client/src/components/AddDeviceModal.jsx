// src/components/AddDeviceModal.jsx
import { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import api from '../api/axiosConfig';

const AddDeviceModal = ({ show, handleClose, onDeviceAdded }) => {
    const [deviceId, setDeviceId] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Відправляємо запит на сервер
            await api.post('/api/devices', { deviceId }); 
            
            // Якщо успішно:
            setDeviceId(''); // очищаємо поле
            onDeviceAdded(); // оновлюємо список на дашборді
            handleClose();   // закриваємо вікно
        } catch (err) {
            setError(err.response?.data?.error || 'Помилка додавання');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton>
                <Modal.Title>Додати новий пристрій</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>ID Пристрою (з прошивки ESP32)</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Наприклад: GH001"
                            value={deviceId}
                            onChange={(e) => setDeviceId(e.target.value)}
                            required
                            autoFocus
                        />
                        <Form.Text className="text-muted">
                            Введіть точний ID, який ви прописали в коді ESP32.
                        </Form.Text>
                    </Form.Group>

                    <div className="d-flex justify-content-end gap-2">
                        <Button variant="secondary" onClick={handleClose}>
                            Скасувати
                        </Button>
                        <Button variant="success" type="submit" disabled={loading}>
                            {loading ? 'Додавання...' : 'Додати'}
                        </Button>
                    </div>
                </Form>
            </Modal.Body>
        </Modal>
    );
};

export default AddDeviceModal;