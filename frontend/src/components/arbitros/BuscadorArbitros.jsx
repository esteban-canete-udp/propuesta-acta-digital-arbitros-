import ListaArbitros from './ListaArbitros.jsx';

function BuscadorArbitros() {
    return (
        <div className="busqueda_arbitros_y_informacion">
            <div className="panel_de_busqueda">
                <svg width="15" height="13" viewBox="0 0 25 25" fill="none" stroke="#a3e635" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="10" cy="12" r="7"></circle>
                    <line x1="20" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input type="text" className="panel-search" placeholder="Buscar arbitro" />
            </div>
            <ListaArbitros />
        </div>
    );
}

export default BuscadorArbitros;
