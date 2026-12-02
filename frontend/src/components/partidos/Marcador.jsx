function Marcador({ partido, mostrarLiga }) {
    const { local, visitante, golesLocal, golesVisitante, estado, minuto, fecha, hora, liga } = partido;
    const esEnVivo = estado === 'en_vivo';

    return (
        <div className={`tarjeta-marcador ${!esEnVivo ? 'programado' : ''}`}>
            <span className="nombre-equipo">{local}</span>
            <div className="marcador-centro">
                {mostrarLiga && <span className="etiqueta-liga">{liga}</span>}
                <div className="marcador-box">
                    {esEnVivo ? (
                        <>
                            <span className="goles">{golesLocal}</span>
                            <span className="separador">-</span>
                            <span className="goles">{golesVisitante}</span>
                        </>
                    ) : (
                        <span className="vs-texto">VS</span>
                    )}
                </div>
                {esEnVivo ? (
                    <span className="minuto-vivo">● {minuto}</span>
                ) : (
                    <span className="fecha-programada">{fecha} • {hora}</span>
                )}
            </div>
            <span className="nombre-equipo">{visitante}</span>
        </div>
    );
}

export default Marcador;