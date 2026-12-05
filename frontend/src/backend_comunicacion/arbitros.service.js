export async function obtenerArbitros() {

    const respuesta = await fetch('/api/arbitros');

    if (!respuesta.ok) {
        throw new Error('no se pudo obtener el arbitro');
    }

    const datos = await respuesta.json();

    return datos;
}