import '../../estilo/TarjetaArbitro.css';

function TarjetaArbitro({ arbitro, cerrar }) {

    return (
        <div className="tarjeta_del_arbitro">

            <div className="top_del_arbitro">

                <h3>{arbitro.nombre}</h3>

                <boton
                    type="boton"
                    className="cerrar-arbitro"
                    onClick={cerrar}
                >
                    x
                </boton>

            </div>

            <p>Categoria: {arbitro.categoria}</p>

            <p>Experiencia: {arbitro.experiencia} años</p>

            <p>Partidos dirigidos: {arbitro.partidos}</p>

        </div>
    );
}

export default TarjetaArbitro;