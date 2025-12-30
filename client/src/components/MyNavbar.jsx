// src/components/MyNavbar.jsx
import { Navbar, Container, Nav, NavDropdown, Badge } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const MyNavbar = () => {
    const navigate = useNavigate();
    const location = useLocation(); // Отримуємо поточний шлях
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const userTitle = (
        <span className="fw-bold text-dark">
            <i className="bi bi-person-circle me-2 text-success fs-5" style={{ verticalAlign: 'middle' }}></i>
            {user.username}
        </span>
    );

    // Перевіряємо, де ми знаходимося
    const isDashboard = location.pathname === '/dashboard';
    const isDevicePage = location.pathname.startsWith('/device/');

    return (
        <Navbar bg="white" expand="lg" className="shadow-sm mb-4 py-3">
            <Container>
                {/* Логотип */}
                <Navbar.Brand as={Link} to="/dashboard" className="fw-bold text-dark fs-5">
                    <i className="bi bi-flower1 me-2 text-success"></i>GreenHouse<span className="text-success">IoT</span>
                </Navbar.Brand>
                
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    {/* Посилання по центру */}
                    <Nav className="mx-auto">
                        
                        {/* 1. Вкладка DASHBOARD */}
                        <Nav.Link 
                            as={Link} 
                            to="/dashboard" 
                            className={`px-3 ${isDashboard ? 'active-nav-link' : ''}`}
                        >
                            <i className="bi bi-grid me-2"></i>Dashboard
                        </Nav.Link>

                        {/* 2. Вкладка DEVICE */}
                        {/* Вона активна (зелена) тільки якщо ми всередині пристрою */}
                        <Nav.Link 
                            as={isDevicePage ? 'span' : Link} // Якщо активна - стає просто текстом, щоб не клікалась
                            to={isDevicePage ? '#' : '/dashboard'} // Якщо не активна - веде на вибір (дашборд)
                            className={`px-3 ${isDevicePage ? 'active-nav-link' : 'text-muted'}`}
                            style={{ cursor: isDevicePage ? 'default' : 'pointer' }}
                        >
                            <i className="bi bi-cpu me-2"></i>Device
                        </Nav.Link>
                        
                        {/* 3. Вкладка ADMIN (тільки для адмінів) */}
                        {user.role === 'admin' && (
                            <Nav.Link 
                                as={Link} 
                                to="/admin" 
                                className={`px-3 text-danger ${location.pathname.startsWith('/admin') ? 'active-admin-link' : ''}`}
                            >
                                <i className="bi bi-shield-lock me-2"></i>Admin Panel
                            </Nav.Link>
                        )}
                    </Nav>
                    
                    {/* Профіль справа */}
                    <Nav>
                        <NavDropdown title={userTitle} id="user-nav-dropdown" align="end" className="user-dropdown">
                            <NavDropdown.Item as={Link} to="/change-password">
                                <i className="bi bi-key me-2"></i>Змінити пароль
                            </NavDropdown.Item>
                            <NavDropdown.Divider />
                            <NavDropdown.Item onClick={handleLogout} className="text-danger">
                                <i className="bi bi-box-arrow-right me-2"></i>Вийти
                            </NavDropdown.Item>
                        </NavDropdown>
                    </Nav>
                </Navbar.Collapse>
            </Container>
            
            {/* CSS стилі для підсвітки */}
            <style>{`
                /* Зелений активний стан */
                .active-nav-link {
                    color: #198754 !important;
                    background-color: #e9f7ef;
                    border-radius: 6px;
                    font-weight: 600;
                }
                /* Червоний активний стан для адмінки */
                .active-admin-link {
                    background-color: #fff5f5;
                    border-radius: 6px;
                    font-weight: 600;
                }
                .navbar-nav .nav-link {
                    color: #6c757d;
                    font-weight: 500;
                    transition: all 0.2s;
                }
                .navbar-nav .nav-link:hover:not(.active-nav-link) {
                    color: #198754;
                }
            `}</style>
        </Navbar>
    );
};

export default MyNavbar;