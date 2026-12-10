import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import { Usuario } from '../modelos/usuario.mjs';

try {

    await mongoose.connect(process.env.MONGODB_URI, {
        dbName: 'actagol_pruebas'
    });

    const cuentas = [
        {
            nombre: 'Administrador',
            correo: 'admin@example.com',
            clave: process.env.CLAVE_ADMIN,
            rol: 'administrador'
        },
        {
            nombre: 'Coordinador',
            correo: 'coordinador@example.com',
            clave: process.env.CLAVE_COORDINADOR,
            rol: 'coordinador'
        }
    ];

    for (const cuenta of cuentas) {

        const existente = await Usuario.findOne({
            correo: cuenta.correo
        });

        if (existente) {

            console.log('La cuenta ya existe:', cuenta.correo);

            continue;
        }

        if (!cuenta.clave || cuenta.clave.length < 12) {

            console.log('Configura la contraseña de:', cuenta.nombre);

            continue;
        }

        const contrasena = await bcrypt.hash(cuenta.clave, 10);

        await Usuario.create({
            nombre: cuenta.nombre,
            correo: cuenta.correo,
            contrasena: contrasena,
            rol: cuenta.rol
        });

        console.log('Cuenta creada:', cuenta.nombre);

    }

} catch (error) {

    console.error(error.message);

} finally {

    await mongoose.disconnect();

}
