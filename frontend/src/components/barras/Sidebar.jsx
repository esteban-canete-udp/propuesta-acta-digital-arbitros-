const CATEGORIAS_MOCK = [
    {
        continente: 'Europa',
        paises: [
            { nombre: 'España', liga: 'LaLiga', equipos: ['Real Madrid', 'FC Barcelona'] },
            { nombre: 'Inglaterra', liga: 'Premier League', equipos: ['Manchester City', 'Manchester United'] },
            { nombre: 'Francia', liga: 'Ligue 1', equipos: ['PSG', 'Olympique de Marsella'] },
        ],
    },
    {
        continente: 'SudAmérica',
        paises: [
            { nombre: 'Argentina', liga: 'Liga Profesional', equipos: ['Boca Juniors', 'River Plate'] },
            { nombre: 'Chile', liga: 'Campeonato Nacional', equipos: ['Colo-Colo', 'Universidad de Chile'] },
        ],
    },
    {
        continente: 'Selecciones',
        paises: [
            { nombre: 'Conmebol', liga: 'Eliminatorias Conmebol', equipos: ['Argentina', 'Chile'] },
            { nombre: 'UEFA', liga: 'UEFA Nations League', equipos: ['España', 'Francia'] },
        ],
    },
];

function normalizarCompeticiones(pais) {
    if (Array.isArray(pais.competiciones) && pais.competiciones.length > 0) {
        return pais.competiciones.map((comp) =>
            typeof comp === 'string'
                ? { nombre: comp, equipos: [] }
                : { nombre: comp.nombre || comp.liga, equipos: comp.equipos || [] }
        );
    }
    if (pais.liga) {
        return [{ nombre: pais.liga, equipos: pais.equipos || [] }];
    }
    return [];
}

function Sidebar({
    categorias = CATEGORIAS_MOCK,
    cargando = false,
    filtroSeleccionado,
    onSeleccionarFiltro,
}) {
    const listaCategorias =
        Array.isArray(categorias) && categorias.length > 0
            ? categorias
            : CATEGORIAS_MOCK;

    const manejarClickFiltro = (e, tipo, valor) => {
        e.preventDefault();
        if (filtroSeleccionado?.tipo === tipo && filtroSeleccionado?.valor === valor) {
            onSeleccionarFiltro(null);
        } else {
            onSeleccionarFiltro({ tipo, valor });
        }
    };

    const estaActivo = (tipo, valor) =>
        filtroSeleccionado?.tipo === tipo && filtroSeleccionado?.valor === valor;

    return (
        <aside className="sidebar">
            <div className="sidebar-heading">Categorías</div>

            {cargando && listaCategorias === CATEGORIAS_MOCK && (
                <div className="category-item">Cargando categorías...</div>
            )}

            {listaCategorias.map((cat) => (
                <details className="category-card" key={cat._id || cat.continente}>
                    <summary>
                        <span>{cat.continente}</span>
                        <span className="arrow">▼</span>
                    </summary>
                    <div className="category-body">
                        {(cat.paises || []).map((pais) => {
                            const competiciones = normalizarCompeticiones(pais);
                            const equiposSinCompeticion =
                                competiciones.length === 0 ? (pais.equipos || []) : [];

                            return (
                                <details className="sub-category" key={pais._id || pais.nombre}>
                                    <summary>
                                        <span>{pais.nombre}</span>
                                        <span className="sub-arrow">▼</span>
                                    </summary>
                                    <div className="sub-body">
                                        {competiciones.map((comp) => (
                                            <div key={comp.nombre}>
                                                <a
                                                    href="#"
                                                    className={`category-item ${estaActivo('liga', comp.nombre) ? 'active' : ''}`}
                                                    onClick={(e) => manejarClickFiltro(e, 'liga', comp.nombre)}
                                                >
                                                    🏆 {comp.nombre}
                                                </a>
                                                {(comp.equipos || []).map((equipo) => (
                                                    <a
                                                        key={equipo}
                                                        href="#"
                                                        className={`category-item ${estaActivo('equipo', equipo) ? 'active' : ''}`}
                                                        onClick={(e) => manejarClickFiltro(e, 'equipo', equipo)}
                                                    >
                                                        {equipo}
                                                    </a>
                                                ))}
                                            </div>
                                        ))}

                                        {equiposSinCompeticion.map((equipo) => (
                                            <a
                                                key={equipo}
                                                href="#"
                                                className={`category-item ${estaActivo('equipo', equipo) ? 'active' : ''}`}
                                                onClick={(e) => manejarClickFiltro(e, 'equipo', equipo)}
                                            >
                                                {equipo}
                                            </a>
                                        ))}
                                    </div>
                                </details>
                            );
                        })}
                    </div>
                </details>
            ))}
        </aside>
    );
}

export default Sidebar;