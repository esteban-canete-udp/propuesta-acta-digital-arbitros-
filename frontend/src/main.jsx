import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/Global.css';
import './styles/Navbar.css';
import './styles/Sidebar.css';
import './styles/PartidosDia.css';
import './styles/Calendario.css';
import './styles/BuscadorArbitros.css';
import './styles/LoginModal.css';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>
);
