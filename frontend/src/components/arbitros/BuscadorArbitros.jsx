import { useState, useEffect } from 'react';
import ListaArbitros from './ListaArbitros.jsx';
import TarjetaArbitro from './TarjetaArbitro.jsx';
import { obtenerArbitros } from '../../backend_comunicacion/arbitros.service.js';

function BuscadorArbitros() {
        const [arbitros, setArbitros] = useState([]);
        const [busqueda, setBusqueda] = useState('');
        const [seleccionado, setSeleccionado] = useState(null);
        const [error, setError] = useState('');

    useEffect(() => {

        async function cargarArbitros() {

            try {
                    const datos = await obtenerArbitros();
                    setArbitros(datos);
                } catch (error) {
                    setError(error.message);

            }
        }

        cargarArbitros();

    }, []);

    const resultados = arbitros.filter(arbitro =>
        arbitro.nombre.toLowerCase().includes(
            busqueda.toLowerCase()
        )
    );
    return (

        <div className="Busqueda_arbitros_y_informacion">

            <div className="panel_de_busqueda">
        <svg
        width="15"
        height="13"
        viewBox="0 0 25 25"
            fill="none"
        troke="#a3e635"
            strokeWidth="5"
        strokeLinecap="round"
            strokeLinejoin="round"
                >
            <circle cx="10" cy="12" r="7" />
        <line x1="20" y1="21"
            x2="16.65" y2="16.65" />
                </svg>
        
        <input
                    type="text"
                    className="panel-search"
                    placeholder="Buscar arbitro"
                    value={busqueda}
                    onChange={e => {
                        setBusqueda(e.target.value);
                        setSeleccionado(null);
                    }}
                />
    </div>

            <ListaArbitros
                arbitros={resultados}
                seleccionar={setSeleccionado}
            />

            {seleccionado && (
                <TarjetaArbitro
                    arbitro={seleccionado}
                    cerrar={() => setSeleccionado(null)}
                />
            )}

        </div>
    );
}
export default BuscadorArbitros;