import { useState, useEffect } from 'react';
import Marcador from './Marcador.jsx';

// Estructura lista para reemplazar por el JSON de MongoDB
const DATOS_MOCK = [
    // EN VIVO
    { _id: '1', liga: 'LaLiga', local: 'Real Madrid', visitante: 'FC Barcelona', golesLocal: 2, golesVisitante: 1, estado: 'en_vivo', minuto: "68'" },
    { _id: '2', liga: 'LaLiga', local: 'Atlético de Madrid', visitante: 'Real Betis', golesLocal: 1, golesVisitante: 0, estado: 'en_vivo', minuto: "41'" },
    { _id: '3', liga: 'Premier League', local: 'Manchester City', visitante: 'Arsenal', golesLocal: 1, golesVisitante: 1, estado: 'en_vivo', minuto: "54'" },
    { _id: '4', liga: 'Premier League', local: 'Liverpool', visitante: 'Manchester United', golesLocal: 3, golesVisitante: 1, estado: 'en_vivo', minuto: "82'" },
    { _id: '5', liga: 'Ligue 1', local: 'PSG', visitante: 'Olympique de Marsella', golesLocal: 2, golesVisitante: 0, estado: 'en_vivo', minuto: "60'" },
    { _id: '6', liga: 'Liga Profesional', local: 'Boca Juniors', visitante: 'River Plate', golesLocal: 0, golesVisitante: 0, estado: 'en_vivo', minuto: "29'" },
    { _id: '7', liga: 'Campeonato Nacional', local: 'Colo-Colo', visitante: 'Universidad de Chile', golesLocal: 1, golesVisitante: 1, estado: 'en_vivo', minuto: "61'" },
    { _id: '8', liga: 'Eliminatorias Conmebol', local: 'Chile', visitante: 'Argentina', golesLocal: 1, golesVisitante: 2, estado: 'en_vivo', minuto: "70'" },
    { _id: '9', liga: 'UEFA Nations League', local: 'España', visitante: 'Francia', golesLocal: 2, golesVisitante: 2, estado: 'en_vivo', minuto: "88'" },

    // PROGRAMADOS
    { _id: '10', liga: 'LaLiga', local: 'FC Barcelona', visitante: 'Sevilla', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '06 Dic', hora: '17:00' },
    { _id: '11', liga: 'LaLiga', local: 'Valencia', visitante: 'Real Madrid', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '07 Dic', hora: '15:30' },
    { _id: '12', liga: 'Premier League', local: 'Chelsea', visitante: 'Manchester City', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '06 Dic', hora: '14:30' },
    { _id: '13', liga: 'Premier League', local: 'Manchester United', visitante: 'Tottenham', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '07 Dic', hora: '13:00' },
    { _id: '14', liga: 'Ligue 1', local: 'AS Monaco', visitante: 'PSG', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '08 Dic', hora: '16:45' },
    { _id: '15', liga: 'Liga Profesional', local: 'River Plate', visitante: 'Racing Club', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '06 Dic', hora: '21:00' },
    { _id: '16', liga: 'Liga Profesional', local: 'San Lorenzo', visitante: 'Boca Juniors', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '07 Dic', hora: '19:15' },
    { _id: '17', liga: 'Campeonato Nacional', local: 'Universidad Católica', visitante: 'Colo-Colo', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '07 Dic', hora: '18:00' },
    { _id: '18', liga: 'Campeonato Nacional', local: 'Universidad de Chile', visitante: 'Everton', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '08 Dic', hora: '20:30' },
    { _id: '19', liga: 'Eliminatorias Conmebol', local: 'Uruguay', visitante: 'Chile', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '10 Dic', hora: '20:00' },
    { _id: '20', liga: 'UEFA Nations League', local: 'Francia', visitante: 'Italia', golesLocal: null, golesVisitante: null, estado: 'programado', fecha: '11 Dic', hora: '16:45' },
];

function PartidosDia({ filtroSeleccionado, onLimpiarFiltro }) {
    const [partidos, setPartidos] = useState([]);

    useEffect(() => {
        // En el futuro con MongoDB:
        // obtenerPartidos(filtroSeleccionado).then(data => setPartidos(data));
        if (!filtroSeleccionado) {
            setPartidos(DATOS_MOCK);
            return;
        }

        const filtrados = DATOS_MOCK.filter((p) => {
            if (filtroSeleccionado.tipo === 'liga') {
                return p.liga === filtroSeleccionado.valor;
            }
            if (filtroSeleccionado.tipo === 'equipo') {
                return p.local === filtroSeleccionado.valor || p.visitante === filtroSeleccionado.valor;
            }
            return true;
        });

        setPartidos(filtrados);
    }, [filtroSeleccionado]);

    const partidosEnVivo = partidos
        .filter((p) => p.estado === 'en_vivo')
        .slice(0, filtroSeleccionado ? undefined : 3);

    const partidosProgramados = partidos
        .filter((p) => p.estado === 'programado')
        .slice(0, filtroSeleccionado ? undefined : 3);

    return (
        <div className="partidos-dia">
            <div className="partidos-header">
                <span>
                    {filtroSeleccionado
                        ? filtroSeleccionado.valor
                        : 'PARTIDOS DEL DÍA'}
                </span>
                {filtroSeleccionado && (
                    <button className="btn-ver-todos" onClick={onLimpiarFiltro}>
                        Ver todos
                    </button>
                )}
            </div>

            <div className="seccion-titulo">● EN VIVO</div>
            {partidosEnVivo.length > 0 ? (
                partidosEnVivo.map((partido) => (
                    <Marcador
                        key={partido._id}
                        partido={partido}
                        mostrarLiga={!filtroSeleccionado || filtroSeleccionado.tipo === 'equipo'}
                    />
                ))
            ) : (
                <p className="sin-partidos">No hay partidos en vivo en este momento.</p>
            )}

            <div className="seccion-titulo programados">📅 PROGRAMADOS</div>
            {partidosProgramados.length > 0 ? (
                partidosProgramados.map((partido) => (
                    <Marcador
                        key={partido._id}
                        partido={partido}
                        mostrarLiga={!filtroSeleccionado || filtroSeleccionado.tipo === 'equipo'}
                    />
                ))
            ) : (
                <p className="sin-partidos">No hay partidos programados próximamente.</p>
            )}
        </div>
    );
}

export default PartidosDia;