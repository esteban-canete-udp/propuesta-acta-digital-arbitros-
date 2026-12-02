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

function Sidebar({ ligaSeleccionada, onSeleccionarLiga }) {
    const manejarClickLiga = (e, nombreLiga) => {
        e.preventDefault();
        onSeleccionarLiga(ligaSeleccionada === nombreLiga ? null : nombreLiga);
    };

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
                                        className={`category-item ${ligaSeleccionada === pais.liga ? 'active' : ''}`}
                                        onClick={(e) => manejarClickLiga(e, pais.liga)}
                                    >
                                        🏆 {pais.liga} (En vivo)
                                    </a>
                                    {pais.equipos.map((equipo) => (
                                        <a
                                            key={equipo}
                                            href="#"
                                            className="category-item"
                                            onClick={(e) => e.preventDefault()}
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