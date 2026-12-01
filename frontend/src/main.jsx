import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

import './estilo/Global.css';
import './estilo/Navbar.css';
import './estilo/Sidebar.css';
import './estilo/PartidosDia.css';
import './estilo/BuscadorArbitros.css';
import './estilo/Calendario.css';
import './estilo/LoginModal.css';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>
);