import { useState } from 'react';

import Navbar from '../components/barras/Navbar.jsx';
import Sidebar from '../components/barras/Sidebar.jsx';
import PartidosDia, { DATOS_MOCK } from '../components/partidos/PartidosDia.jsx';
import BuscadorArbitros from '../components/arbitros/BuscadorArbitros.jsx';
import Calendario from '../components/calendario/Calendario.jsx';
import LoginModal from '../components/login/LoginModal.jsx';

// Ruta hacia src/components/ControlArbitralOverlay.jsx
import ControlArbitralOverlay, {
    CUENTAS_PRUEBA_HITO3,
} from '../components/ControlArbitralOverlay.jsx';

function Inicio() {
    const [modalAbierto, setModalAbierto] = useState(false);
    // filtroSeleccionado: { tipo: 'liga' | 'equipo' | 'fecha', valor: string, etiqueta?: string } | null
    const [filtroSeleccionado, setFiltroSeleccionado] = useState(null);

    // Estado del overlay difuminado de Control Arbitral (Hito 3)
    const [controlAbierto, setControlAbierto] = useState(false);
    const [partidoControlId, setPartidoControlId] = useState(null);

    function abrirModal() {
        setModalAbierto(true);
    }

    function cerrarModal() {
        setModalAbierto(false);
    }

    function abrirControlArbitral(partidoId = null) {
        if (partidoId) {
            setPartidoControlId(partidoId);
        }
        setControlAbierto(true);
    }

    function cerrarControlArbitral() {
        setControlAbierto(false);
    }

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
            {/* Le pasamos abrirControlArbitral por si pones el botón en Navbar.jsx al lado de INGRESAR */}
            <Navbar
                abrirModal={abrirModal}
                abrirControlArbitral={() => abrirControlArbitral()}
            />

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
                            onAbrirControlArbitral={abrirControlArbitral}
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

            {/* Botón flotante para abrir Control Arbitral desde ya.
                Si agregas el botón dentro de Navbar.jsx, puedes quitar este <button>. */}
            <button
                type="button"
                onClick={() => abrirControlArbitral()}
                style={{
                    position: 'fixed',
                    bottom: '22px',
                    right: '22px',
                    zIndex: 900,
                    backgroundColor: '#a3e635',
                    color: '#000000',
                    border: '2px solid #a3e635',
                    borderRadius: '999px',
                    padding: '10px 20px',
                    fontWeight: 800,
                    fontSize: '13px',
                    letterSpacing: '0.03em',
                    cursor: 'pointer',
                    boxShadow: '0 8px 24px rgba(163, 230, 53, 0.35)',
                }}
            >
                CONTROL ARBITRAL
            </button>

            <LoginModal abierto={modalAbierto} cerrarModal={cerrarModal} />

            {/* Panel superpuesto con fondo difuminado sobre tu página actual */}
            <ControlArbitralOverlay
                abierto={controlAbierto}
                onCerrar={cerrarControlArbitral}
                usuario={CUENTAS_PRUEBA_HITO3.arbitro}
                partidosExternos={DATOS_MOCK}
                partidoInicialId={partidoControlId}
                permitirCambioRolDemo={true}
            />
        </>
    );
}

export default Inicio;s