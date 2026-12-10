import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Usuario } from '../modelos/usuario.mjs';

try {
    await mongoose.connect(process.env.MONGODB_URI, {
        dbName: 'actagol_pruebas'
    });

    for (let i = 1; i <= 60; i++) {

        const correo = `arbitro${i}@example.com`;
        const clave = `arbitro${i}`;

        const contrasena = await bcrypt.hash(clave, 10);

        const usuario = await Usuario.findOne({
            correo: correo,
            rol: 'arbitro'
        });

        if (usuario) {
            usuario.contrasena = contrasena;
            await usuario.save();

            console.log(`Arbitro ${i} actualizado`);
        }
    }

    console.log('Proceso completado');

} catch (error) {
    console.error(error.message);
} finally {
    await mongoose.disconnect();
}

