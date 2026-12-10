
const API_BASE_URL = '/api';

/*Función para comunicarse con el backend. */
export async function apiRequest(endpoint, options = {}) {
    const configuracion = {
        ...options,
        credentials: 'same-origin',
        headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...options.headers
        }
    };

    const respuesta = await fetch(
        `${API_BASE_URL}${endpoint}`,
        configuracion
    );

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(
            datos.error ||
            datos.mensaje ||
            `Error en la solicitud: ${respuesta.status}`
        );
    }

    return datos;
}
/*Solicitudes GET. */

export function apiGet(endpoint) {
    return apiRequest(endpoint, {
        method: 'GET'
    });
}
/*Solicitudes POST. */

export function apiPost(endpoint, datos) {
    return apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(datos)
    });
}
