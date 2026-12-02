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

function Sidebar({ filtroSeleccionado, onSeleccionarFiltro }) {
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

            {CATEGORIAS_MOCK.map((cat) => (
                <details className="category-card" key={cat.continente}>
                    <summary>
                        <span>{cat.continente}</span>
                        <span className="arrow">▼</span>
                    </summary>
                    <div className="category-body">
                        {cat.paises.map((pais) => (
                            <details className="sub-category" key={pais.nombre}>
                                <summary>
                                    <span>{pais.nombre}</span>
                                    <span className="sub-arrow">▼</span>
                                </summary>
                                <div className="sub-body">
                                    <a
                                        href="#"
                                        className={`category-item ${estaActivo('liga', pais.liga) ? 'active' : ''}`}
                                        onClick={(e) => manejarClickFiltro(e, 'liga', pais.liga)}
                                    >
                                        🏆 {pais.liga}
                                    </a>
                                    {pais.equipos.map((equipo) => (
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
                        ))}
                    </div>
                </details>
            ))}
        </aside>
    );
}

export default Sidebar;