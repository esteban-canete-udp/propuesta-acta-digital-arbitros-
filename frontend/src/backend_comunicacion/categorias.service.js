// Obtener categorias desde el backend / MongoDB
export async function obtenerCategorias() {

    const respuesta = await fetch('/api/categorias', {
        credentials: 'same-origin'
    });

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(datos.error || 'Error al obtener categorias');
    }

    return Array.isArray(datos) ? datos : datos.categorias || [];
}


// Crear o agregar categoria / pais / liga / equipo en el backend
export async function crearCategoria(datosCategoria) {

    const respuesta = await fetch('/api/categorias', {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        credentials: 'same-origin',

        body: JSON.stringify(datosCategoria)
    });

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(datos.error || 'Error al guardar categoria');
    }

    return datos;
}