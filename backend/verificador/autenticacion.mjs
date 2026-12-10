import { Usuario } from '../modelos/usuario.mjs';

// Verificar si el usuario ha iniciado sesion

export async function verificarSesion(req, res, next) {

    if (!req.session?.usuario) {

        return res.status(401).json({
            error: 'Debes iniciar sesion'
        });

    }

    try {

        const usuario = await Usuario.findById(
            req.session.usuario.id
        );

        if (!usuario) {

            return res.status(401).json({
                error: 'Usuario no encontrado'
            });

        }

        req.usuario = usuario;

        next();

    } catch (error) {

        res.status(500).json({
            error: 'Error al verificar la sesion'
        });

    }

}


// Verificar el rol del usuario

export function verificarRol(...roles) {

    return (req, res, next) => {

        if (!req.usuario || !roles.includes(req.usuario.rol)) {

            return res.status(403).json({
                error: 'No tienes permiso'
            });

        }

        next();

    };

}
