import { useState } from 'react';

import Navbar from '../components/barras/Navbar.jsx';
import Sidebar from '../components/barras/Sidebar.jsx';
import PartidosDia, { DATOS_MOCK } from '../components/partidos/PartidosDia.jsx';
import BuscadorArbitros from '../components/arbitros/BuscadorArbitros.jsx';
import Calendario from '../components/calendario/Calendario.jsx';
import LoginModal from '../components/login/LoginModal.jsx';

function Inicio() {
    const [modalAbierto, setModalAbierto] = useState(false);
    // filtroSeleccionado: { tipo: 'liga' | 'equipo' | 'fecha', valor: string, etiqueta?: string } | null
    const [filtroSeleccionado, setFiltroSeleccionado] = useState(null);

    function abrirModal() { setModalAbierto(true); }
    function cerrarModal() { setModalAbierto(false); }

    const fechaSeleccionada =
        filtroSeleccionado?.tipo === 'fecha' ? filtroSeleccionado.valor : null;

    // Si hay una liga o equipo seleccionado en el Sidebar, el calendario ilumina solo los días de esa liga/equipo
    const partidosParaCalendario =
        filtroSeleccionado && filtroSeleccionado.tipo !== 'fecha'
            ? DATOS_MOCK.filter((p) =>
                filtroSeleccionado.tipo === 'liga'
                    ? p.liga === filtroSeleccionado.valor
                    : p.local === filtroSeleccionado.valor || p.visitante === filtroSeleccionado.valor
            )
            : DATOS_MOCK;

    function manejarSeleccionFecha(fechaISO) {
        if (!fechaISO) {
            setFiltroSeleccionado(null);
            return;
        }
        const [, mes, dia] = fechaISO.split('-');
        setFiltroSeleccionado({
            tipo: 'fecha',
            valor: fechaISO,
            etiqueta: `PARTIDOS DEL ${dia}/${mes}`,
        });
    }

    return (
        <>
            <Navbar abrirModal={abrirModal} />
            <div className="main-container">
                <Sidebar
                    filtroSeleccionado={filtroSeleccionado}
                    onSeleccionarFiltro={setFiltroSeleccionado}
                />
                <main className="content-area-tres-columnas">
                    <div className="columna-central">
                        <PartidosDia
                            filtroSeleccionado={filtroSeleccionado}
                            onLimpiarFiltro={() => setFiltroSeleccionado(null)}
                        />
                        <BuscadorArbitros />
                    </div>
                    <Calendario
                        partidos={partidosParaCalendario}
                        fechaSeleccionada={fechaSeleccionada}
                        onSeleccionarFecha={manejarSeleccionFecha}
                    />
                </main>
            </div>
            <LoginModal abierto={modalAbierto} cerrarModal={cerrarModal} />
        </>
    );
}

export default Inicio;