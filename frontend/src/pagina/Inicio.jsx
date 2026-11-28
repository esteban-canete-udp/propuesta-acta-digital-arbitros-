import { useState } from 'react';
import Navbar from '../components/comunes/Navbar.jsx';
import Sidebar from '../components/comunes/Sidebar.jsx';
import PartidosDia from '../components/partidos/PartidosDia.jsx';
import BuscadorArbitros from '../components/arbitros/BuscadorArbitros.jsx';
import Calendario from '../components/calendario/Calendario.jsx';
import LoginModal from '../components/autenticacion/LoginModal.jsx';

function Inicio() {
    const [modalAbierto, setModalAbierto] = useState(false);

    function abrirModal() { setModalAbierto(true); }
    function cerrarModal() { setModalAbierto(false); }

    return (
        <>
            <Navbar abrirModal={abrirModal} />
            <div className="main-container">
                <Sidebar />
                <main className="content-area-tres-columnas">
                    <div className="columna-central">
                        <PartidosDia />
                        <BuscadorArbitros />
                    </div>
                    <Calendario />
                </main>
            </div>
            <LoginModal abierto={modalAbierto} cerrarModal={cerrarModal} />
        </>
    );
}

export default Inicio;
