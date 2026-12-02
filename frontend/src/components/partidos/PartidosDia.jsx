import { useState, useEffect } from 'react';
import Marcador from './Marcador.jsx';

// Datos temporales, despues cambienlo con el amongus (mongo)
const DATOS_MOCK = [
    { _id: '1', liga: 'LaLiga', local: 'Real Madrid', visitante: 'FC Barcelona', golesLocal: 2, golesVisitante: 1, minuto: "68'" },
    { _id: '2', liga: 'LaLiga', local: 'Atlético de Madrid', visitante: 'Real Betis', golesLocal: 1, golesVisitante: 0, minuto: "41'" },
    { _id: '3', liga: 'Premier League', local: 'Manchester City', visitante: 'Arsenal', golesLocal: 1, golesVisitante: 1, minuto: "54'" },
    { _id: '4', liga: 'Premier League', local: 'Liverpool', visitante: 'Manchester United', golesLocal: 3, golesVisitante: 1, minuto: "82'" },
    { _id: '5', liga: 'Liga Profesional', local: 'Boca Juniors', visitante: 'River Plate', golesLocal: 0, golesVisitante: 0, minuto: "29'" },
    { _id: '6', liga: 'Liga Profesional', local: 'Racing Club', visitante: 'Independiente', golesLocal: 2, golesVisitante: 1, minuto: "75'" },
    { _id: '7', liga: 'Campeonato Nacional', local: 'Colo-Colo', visitante: 'Universidad de Chile', golesLocal: 1, golesVisitante: 1, minuto: "61'" },
    { _id: '8', liga: 'Campeonato Nacional', local: 'Universidad Católica', visitante: 'Coquimbo Unido', golesLocal: 2, golesVisitante: 0, minuto: "37'" },
    { _id: '9', liga: 'Eliminatorias Conmebol', local: 'Chile', visitante: 'Argentina', golesLocal: 1, golesVisitante: 2, minuto: "70'" },
    { _id: '10', liga: 'Eliminatorias Conmebol', local: 'Brasil', visitante: 'Uruguay', golesLocal: 1, golesVisitante: 1, minuto: "45'" },
    { _id: '11', liga: 'UEFA Nations League', local: 'España', visitante: 'Francia', golesLocal: 2, golesVisitante: 2, minuto: "88'" },
    { _id: '12', liga: 'UEFA Nations League', local: 'Alemania', visitante: 'Italia', golesLocal: 1, golesVisitante: 0, minuto: "19'" },
];

function PartidosDia({ ligaSeleccionada, onLimpiarFiltro }) {
    const [partidos, setPartidos] = useState([]);

    useEffect(() => {
        // Cuando conecten among us, aquí llamen a:
        // obtenerPartidosPorLiga(ligaSeleccionada).then(data => setPartidos(data));
        if (ligaSeleccionada) {
            setPartidos(DATOS_MOCK.filter((p) => p.liga === ligaSeleccionada));
        } else {
            setPartidos(DATOS_MOCK.slice(0, 4));
        }
    }, [ligaSeleccionada]);

    return (
        <div className="partidos-dia">
            <div className="partidos-header">
                <span>
                    {ligaSeleccionada
                        ? `EN VIVO - ${ligaSeleccionada}`
                        : 'PARTIDOS DEL DÍA'}
                </span>
                {ligaSeleccionada && (
                    <button className="btn-ver-todos" onClick={onLimpiarFiltro}>
                        Ver todos
                    </button>
                )}
            </div>

            {partidos.length > 0 ? (
                partidos.map((partido) => (
                    <Marcador
                        key={partido._id}
                        local={partido.local}
                        visitante={partido.visitante}
                        golesLocal={partido.golesLocal}
                        golesVisitante={partido.golesVisitante}
                        minuto={partido.minuto}
                        liga={!ligaSeleccionada ? partido.liga : null}
                    />
                ))
            ) : (
                <p className="sin-partidos">No hay partidos en vivo para esta liga.</p>
            )}
        </div>
    );
}

export default PartidosDia;