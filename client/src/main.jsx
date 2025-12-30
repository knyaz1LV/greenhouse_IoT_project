import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client' // Імпортуємо саму функцію createRoot
import './index.css'
import App from './App.jsx'

// 1. Підключаємо Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
// 2. Підключаємо Router
import { BrowserRouter } from 'react-router-dom';

// 3. Використовуємо createRoot напряму (без ReactDOM)
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)