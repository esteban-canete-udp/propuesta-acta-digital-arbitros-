import { useState } from 'react';

import Navbar from '../components/barras/Navbar.jsx';
import Sidebar from '../components/barras/Sidebar.jsx';
import PartidosDia from '../components/partidos/PartidosDia.jsx';
import BuscadorArbitros from '../components/arbitros/BuscadorArbitros.jsx';
import Calendario from '../components/calendario/Calendario.jsx';
import LoginModal from '../components/login/LoginModal.jsx';
function Inicio() {
    const [modalAbierto, setModalAbierto] = useState(false);
    const [ligaSeleccionada, setLigaSeleccionada] = useState(null);

    function abrirModal() { setModalAbierto(true); }
    function cerrarModal() { setModalAbierto(false); }

    return (
        <>
            <Navbar abrirModal={abrirModal} />
            <div className="main-container">
                <Sidebar
                    ligaSeleccionada={ligaSeleccionada}
                    onSeleccionarLiga={setLigaSeleccionada}/>
                <main className="content-area-tres-columnas">
                    <div className="columna-central">
                        <PartidosDia
                            ligaSeleccionada={ligaSeleccionada}
                            onLimpiarFiltro={() => setLigaSeleccionada(null)}/>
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
