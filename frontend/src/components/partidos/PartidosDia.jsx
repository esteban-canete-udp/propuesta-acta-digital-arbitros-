import Marcador from './Marcador.jsx';

function PartidosDia() {
    return (
        <div className="partidos-dia">
            <div className="partidos-header">PARTIDOS DEL DIA</div>
            <Marcador local="EQUIPO 1" visitante="EQUIPO 2" golesLocal={0} golesVisitante={2} />
            <Marcador local="EQUIPO 3" visitante="EQUIPO 4" golesLocal={1} golesVisitante={1} />
        </div>
    );
}

export default PartidosDia;
