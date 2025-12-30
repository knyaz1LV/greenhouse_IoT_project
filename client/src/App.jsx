// src/App.jsx
import { Routes, Route } from 'react-router-dom';

// === ВАЖЛИВО: ПЕРЕВІРТЕ ЧИ Є ВСІ ЦІ ІМПОРТИ ===
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DeviceDetails from './pages/DeviceDetails';
import Landing from './pages/Landing';
import AdminPanel from './pages/AdminPanel'; 
import ChangePassword from './pages/ChangePassword';
// ==============================================



function App() {
  return (
    <div className="bg-light min-vh-100">
      <Routes>
        {/* Головна сторінка - Лендінг */}
        <Route path="/" element={<Landing />} />
        
        {/* Сторінки авторизації */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Захищені сторінки */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/device/:id" element={<DeviceDetails />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/change-password" element={<ChangePassword />} />
      </Routes>
    </div>
  );
}

export default App;