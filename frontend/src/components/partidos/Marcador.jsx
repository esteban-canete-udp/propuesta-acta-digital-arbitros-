function Marcador({ local, visitante, golesLocal, golesVisitante }) {
    return (
        <div className="tarjeta-marcador">
            <span className="nombre-equipo">{local}</span>
            <div className="marcador-box">
                <span className="goles">{golesLocal}</span>
                <span className="separador">-</span>
                <span className="goles">{golesVisitante}</span>
            </div>
            <span className="nombre-equipo">{visitante}</span>
        </div>
    );
}

export default Marcador;
