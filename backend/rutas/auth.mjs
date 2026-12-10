import { Arbitro } from '../modelos/arbitro.mjs';
import {
    verificarSesion,
    verificarRol
} from '../verificador/autenticacion.mjs';
import express from 'express';
import bcrypt from 'bcryptjs';
import { Usuario } from '../modelos/usuario.mjs';

const router = express.Router();

router.post('/login', async (req, res) => {

    try {

        const { correo, contrasena } = req.body;

        if (typeof correo !== 'string' ||
            typeof contrasena !== 'string' ||
            !correo.trim() || !contrasena) {

            return res.status(400).json({
                error: 'Completa todos los campos'
            });
        }

        const usuario = await Usuario.findOne({
            correo: correo.trim().toLowerCase()
        }).select('+contrasena');

        if (!usuario) {
            return res.status(401).json({
                error: 'Credenciales incorrectas'
            });
        }

        const valida = await bcrypt.compare(
            contrasena,
            usuario.contrasena
        );

        if (!valida) {
            return res.status(401).json({
                error: 'Credenciales incorrectas'
            });
        }
       const arbitro = usuario.arbitroId
         ? await Arbitro.findById(usuario.arbitroId)
       :null;
      req.session.regenerate((error) => {
    if (error) {
        console.error('Error de sesion:', error.message);
        return res.status(500).json({
            error: 'No se pudo iniciar la sesion'
        });
    }

    req.session.usuario={
id: usuario._id.toString(),
nombre: usuario.nombre,
correo: usuario.correo,
rol:usuario.rol,
arbitroId: usuario.arbitroId,
numeroArbitro: arbitro?.id ?? null
};   

    req.session.save((error) => {

        if (error) {
            return res.status(500).json({
                error: 'No se pudo guardar la sesion'
            });
        }

        res.json({
            mensaje: 'Inicio de sesion correcto',
            usuario: req.session.usuario
        });

    });

});


    } catch (error) {

        res.status(500).json({
            error: 'Error del servidor'
        });

    }

});
router.post('/logout', (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            return res.status(500).json({
                error: 'No se pudo cerrar sesion'
            });
        }

        res.clearCookie('futbolero.sid', {
            path: '/',
            httpOnly: true,
            sameSite: 'lax'
        });

        res.json({
            mensaje: 'Sesion cerrada'
        });

    });

});
router.get(
    '/control-arbitral',
    verificarSesion,
    verificarRol('arbitro'),
    (req, res) => {

        res.json({
            mensaje: 'Acceso autorizado',
            nombre: req.usuario.nombre,
            rol: req.usuario.rol
        });

    }
);
 
router.get('/me', verificarSesion, async (req, res) => {

    try {

        const arbitro = req.usuario.arbitroId
            ? await Arbitro.findById(req.usuario.arbitroId)
            : null;

        res.json({

            usuario: {
                id: req.usuario._id,
                nombre: req.usuario.nombre,
                correo: req.usuario.correo,
                rol: req.usuario.rol,
                arbitroId: req.usuario.arbitroId,
                numeroArbitro: arbitro?.id ?? null
            }

        });

    } catch (error) {

        res.status(500).json({
            error: 'Error al consultar usuario'
        });

    }

});
router.post('/register', async (req, res) => {

    try {

        const { usuario, correo, password } = req.body || {};

        if (
            typeof usuario !== 'string' ||
            typeof correo !== 'string' ||
            typeof password !== 'string' ||
            !usuario.trim() ||
            !correo.trim()
        ) {

            return res.status(400).json({
                error: 'Completa todos los campos'
            });

        }

        if (
            password.length < 12 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {

            return res.status(400).json({
                error: 'Utiliza una contraseña de al menos 12 caracteres y maximo 72 bytes'
            });

        }

        const correoNormalizado = correo.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoNormalizado)) {

            return res.status(400).json({
                error: 'Correo incorrecto'
            });

        }

        const existente = await Usuario.findOne({
            correo: correoNormalizado
        });

        if (existente) {

            return res.status(409).json({
                error: 'El correo ya esta registrado'
            });

        }

        const contrasena = await bcrypt.hash(password, 10);

        const nuevoUsuario = await Usuario.create({

            nombre: usuario.trim(),
            correo: correoNormalizado,
            contrasena: contrasena,
            rol: 'pendiente'

        });

        res.status(201).json({

            mensaje: 'Cuenta creada correctamente',

            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                correo: nuevoUsuario.correo,
                rol: nuevoUsuario.rol
            }

        });

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).json({
                error: 'El correo ya esta registrado'
            });

        }

        res.status(500).json({
            error: 'Error al registrar usuario'
        });

    }

});
export default router;


