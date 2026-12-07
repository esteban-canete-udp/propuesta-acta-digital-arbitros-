import { useState, useEffect } from 'react';

import Navbar from '../components/barras/Navbar.jsx';
import Sidebar from '../components/barras/Sidebar.jsx';
import PartidosDia, { DATOS_MOCK } from '../components/partidos/PartidosDia.jsx';
import BuscadorArbitros from '../components/arbitros/BuscadorArbitros.jsx';
import Calendario from '../components/calendario/Calendario.jsx';
import LoginModal from '../components/login/LoginModal.jsx';
import ControlArbitralOverlay from '../components/ControlArbitralOverlay.jsx';
import CoordinadorOverlay from '../components/CoordinadorOverlay.jsx';

import { obtenerCategorias } from '../backend_comunicacion/categorias.service.js';
import {
    obtenerSesion,
    cerrarSesion
} from '../backend_comunicacion/auth.service.js';

function Inicio() {

    const [modalAbierto, setModalAbierto] = useState(false);

    const [filtroSeleccionado, setFiltroSeleccionado] = useState(null);

    const [controlAbierto, setControlAbierto] = useState(false);

    const [coordinadorAbierto, setCoordinadorAbierto] = useState(false);

    const [partidoControlId, setPartidoControlId] = useState(null);

    const [categorias, setCategorias] = useState([]);

    const [cargandoCategorias, setCargandoCategorias] = useState(true);

    // Usuario autenticado
    const [usuario, setUsuario] = useState(null);

    // Comprobar el rol del usuario
    const esArbitro = usuario?.rol === 'arbitro';
    const esAdministrador = usuario?.rol === 'administrador';

    const esCoordinador = usuario?.rol === 'coordinador';

    const tienePermiso = esArbitro || esAdministrador || esCoordinador;

    // Recuperar la sesion al actualizar la pagina
    useEffect(() => {

        obtenerSesion()
            .then(setUsuario)
            .catch(console.error);

    }, []);

    // Cargar categorias desde el backend / MongoDB
    useEffect(() => {

        obtenerCategorias()
            .then((datos) => {
                if (Array.isArray(datos) && datos.length > 0) {
                    setCategorias(datos);
                }
            })
            .catch(() => {
                // Mantiene el respaldo local si aun no responde el backend
            })
            .finally(() => {
                setCargandoCategorias(false);
            });

    }, []);

    function abrirModal() {
        setModalAbierto(true);
    }

    function cerrarModal() {
        setModalAbierto(false);
    }

    // Recibir al usuario que inicia sesion
    function manejarLogin(datosUsuario) {

        setUsuario(datosUsuario);

    }

    // Cerrar la sesion
    async function manejarCerrarSesion() {

        try {

            await cerrarSesion();

            setUsuario(null);
            setControlAbierto(false);
            setCoordinadorAbierto(false);
            setPartidoControlId(null);

        } catch (error) {

            console.error(error.message);

            alert('No se pudo cerrar la sesion');

        }
    }

    function abrirControlArbitral(partidoId = null) {

        if (!tienePermiso) {
            return;
        }

        setPartidoControlId(partidoId);

        if (esCoordinador) {
            setCoordinadorAbierto(true);
            return;
        }

        setControlAbierto(true);
    }

    function cerrarControlArbitral() {
        setControlAbierto(false);
    }

    function cerrarCoordinador() {
        setCoordinadorAbierto(false);
    }

    const fechaSeleccionada =
        filtroSeleccionado?.tipo === 'fecha'
            ? filtroSeleccionado.valor
            : null;

    const partidosParaCalendario =
        filtroSeleccionado && filtroSeleccionado.tipo !== 'fecha'
            ? DATOS_MOCK.filter((p) =>
                filtroSeleccionado.tipo === 'liga'
                    ? p.liga === filtroSeleccionado.valor
                    : p.local === filtroSeleccionado.valor ||
                      p.visitante === filtroSeleccionado.valor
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

            <Navbar
                abrirModal={abrirModal}
                abrirControlArbitral={
                    esArbitro
                        ? () => abrirControlArbitral()
                        : undefined
                }
                usuario={usuario}
                cerrarSesion={manejarCerrarSesion}
            />

            <div className="main-container">

                <Sidebar
                    categorias={categorias}
                    cargando={cargandoCategorias}
                    filtroSeleccionado={filtroSeleccionado}
                    onSeleccionarFiltro={setFiltroSeleccionado}
                />

                <main className="content-area-tres-columnas">

                    <div className="columna-central">

                        <PartidosDia
                            filtroSeleccionado={filtroSeleccionado}
                            onLimpiarFiltro={() => setFiltroSeleccionado(null)}
                            onAbrirControlArbitral={
                                esArbitro
                                    ? abrirControlArbitral
                                    : undefined
                            }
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

            {/* Control arbitral exclusivo para arbitros */}

            {tienePermiso && (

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
                    {/* que el boton varie segun quien lo usa */}
                    {esAdministrador
                        ? 'PANEL ADMINISTRATIVO'
                        : esCoordinador
                        ? 'PANEL COORDINADOR'
                        : 'CONTROL ARBITRAL'}
                </button>

            )}

            <LoginModal
                abierto={modalAbierto}
                cerrarModal={cerrarModal}
                onLogin={manejarLogin}
            />

            {tienePermiso && (

                <ControlArbitralOverlay
                    abierto={controlAbierto}
                    onCerrar={cerrarControlArbitral}
                    usuario={usuario}
                    partidosExternos={DATOS_MOCK}
                    partidoInicialId={partidoControlId}
                    permitirCambioRolDemo={false}
                />

            )}

            {esCoordinador && (

                <CoordinadorOverlay
                    abierto={coordinadorAbierto}
                    onCerrar={cerrarCoordinador}
                    usuario={usuario}
                    partidosExternos={DATOS_MOCK}
                    partidoInicialId={partidoControlId}
                />

            )}

        </>

    );

}

export default Inicio;