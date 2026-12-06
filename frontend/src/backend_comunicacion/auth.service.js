// Registrar usuario
export async function registrarUsuario(datosRegistro) {

    const respuesta = await fetch('/api/auth/register', {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(datosRegistro)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.error || 'Error al registrar usuario');
    }

    return datos;
}


// Iniciar sesion
export async function iniciarSesion(correo, contrasena) {

    const respuesta = await fetch('/api/auth/login', {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        credentials: 'same-origin',

        body: JSON.stringify({
            correo,
            contrasena
        })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.error || 'Error al iniciar sesion');
    }

    return datos.usuario;
}


// Obtener sesion activa
export async function obtenerSesion() {

    const respuesta = await fetch('/api/auth/me', {
        credentials: 'same-origin'
    });

    if (respuesta.status === 401) {
        return null;
    }

    if (!respuesta.ok) {
        throw new Error('Error al consultar sesion');
    }

    const datos = await respuesta.json();

    return datos.usuario;
}


// Cerrar sesion
export async function cerrarSesion() {

    const respuesta = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin'
    });

    if (!respuesta.ok) {
        throw new Error('Error al cerrar sesion');
    }
}