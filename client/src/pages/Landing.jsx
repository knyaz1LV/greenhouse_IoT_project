// src/pages/Landing.jsx
import { Container, Row, Col, Navbar, Nav } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Landing = () => {
    return (
        <div style={{ overflowX: 'hidden' }}>
            <Navbar expand="lg" fixed="top" className="py-3">
                <Container>
                    <Navbar.Brand href="#" className="navbar-brand">
                        <i className="bi bi-flower1 me-2 text-success"></i>GreenHouse<span>IoT</span>
                    </Navbar.Brand>
                    <Navbar.Toggle aria-controls="landing-navbar" />
                    <Navbar.Collapse id="landing-navbar">
                        <Nav className="ms-auto gap-2">
                            <Link to="/login" className="btn btn-outline-success fw-bold px-4 rounded-pill">Увійти</Link>
                            <Link to="/register" className="btn btn-success fw-bold px-4 rounded-pill">Реєстрація</Link>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>

            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-overlay"></div>
                <Container className="hero-content">
                    <Row>
                        <Col lg={8}>
                            <h1 className="hero-title">Майбутнє вашої теплиці вже тут.</h1>
                            <p className="hero-text">
                                Керуйте кліматом, поливом та освітленням з будь-якої точки світу.
                                Отримуйте сповіщення та аналізуйте графіки росту в реальному часі.
                            </p>
                            <div className="d-flex gap-3 flex-wrap justify-content-lg-start justify-content-center">
                                <Link to="/register" className="btn-custom-primary text-decoration-none">
                                    <i className="bi bi-rocket-takeoff me-2"></i> Почати безкоштовно
                                </Link>
                                <a href="#features" className="btn-custom-outline text-decoration-none">
                                    Дізнатись більше
                                </a>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Features Section */}
            <section id="features" className="features-section">
                <Container>
                    <div className="text-center mb-5">
                        <h6 className="text-success fw-bold text-uppercase ls-2">ЧОМУ ОБИРАЮТЬ НАС</h6>
                        <h2 className="fw-bold display-6">Повний контроль над врожаєм</h2>
                    </div>

                    <Row className="g-4">
                        <Col md={4}>
                            <div className="feature-card">
                                <div className="feature-icon"><i className="bi bi-graph-up-arrow"></i></div>
                                <h4 className="fw-bold mb-3">Аналітика та Графіки</h4>
                                <p className="text-muted">Зберігаємо історію температури та вологості. Аналізуйте дані, щоб створити ідеальні умови для рослин.</p>
                            </div>
                        </Col>
                        <Col md={4}>
                            <div className="feature-card">
                                <div className="feature-icon"><i className="bi bi-wifi"></i></div>
                                <h4 className="fw-bold mb-3">Віддалений Доступ</h4>
                                <p className="text-muted">Вмикайте полив чи світло одним натисканням на смартфоні, де б ви не знаходилися.</p>
                            </div>
                        </Col>
                        <Col md={4}>
                            <div className="feature-card">
                                <div className="feature-icon"><i className="bi bi-shield-check"></i></div>
                                <h4 className="fw-bold mb-3">Надійність та Безпека</h4>
                                <p className="text-muted">Ваші дані захищені. Система автоматично сповістить вас, якщо показники вийдуть за межі норми.</p>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <footer className="bg-dark text-white py-4 text-center">
                <Container>
                    <p className="mb-0 text-white-50 small">&copy; 2025 GreenHouse IoT Project. Всі права захищено.</p>
                </Container>
            </footer>
        </div>
    );
};

export default Landing;