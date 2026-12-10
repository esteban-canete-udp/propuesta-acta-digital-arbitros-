import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

import { Usuario } from '../modelos/usuario.mjs';
import { Arbitro } from '../modelos/arbitro.mjs';

try {

    await mongoose.connect(process.env.MONGODB_URI);

    for (let i = 1; i <= 60; i++) {

        const arbitro = await Arbitro.findOne({ id: i });

        if (!arbitro) {
            continue;
        }

        const correo = `arbitro${i}@example.com`;

        const existente = await Usuario.findOne({ correo });

        if (!existente) {

            const clave = randomBytes(12).toString('hex');

            const contrasena = await bcrypt.hash(clave, 10);

            await Usuario.create({
                nombre: arbitro.nombre,
                correo: correo,
                contrasena: contrasena,
                rol: 'arbitro',
                arbitroId: arbitro._id
            });

            console.log('Usuario creado:', correo);
            console.log('Clave inicial:', clave);

        }
    }

    console.log('Proceso completado');

} catch (error) {

    console.error(error.message);

} finally {

    await mongoose.disconnect();

}
