export async function registrarUsuario(datosRegistro) {
    const respuesta = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(datosRegistro),
    });

    const data = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(data.mensaje || 'No se pudo completar el registro.');
    }

    return data;
}