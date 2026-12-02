function ListaArbitros({ arbitros, seleccionar }) {

    return (
        <div className="contenedor-resultados">

            {arbitros.length === 0 && (
                <span className="texto-arbitro">
                    No se encontro el arbitro
                </span>
            )}

            {arbitros.map(arbitro => (

                <button
                    type="button"
                    key={arbitro.id}
                    className="resultado-arbitro"
                    onClick={() => seleccionar(arbitro)}
                >
                    {arbitro.nombre}
                </button>

            ))}

        </div>
    );
}

export default ListaArbitros;