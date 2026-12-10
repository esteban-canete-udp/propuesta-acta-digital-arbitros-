import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

try {

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('Base de datos:', mongoose.connection.name);

    for (const nombre of ['actagol', 'actagol_pruebas']) {

        const db = mongoose.connection.useDb(nombre);
        const usuarios = db.collection('usuarios');

        const cantidad = await usuarios.countDocuments();

        const usuario = await usuarios.findOne({
            correo: 'arbitro50@example.com'
        });

        console.log('\nBase:', nombre);
        console.log('Cantidad de usuarios:', cantidad);

        if (usuario) {

            console.log('Arbitro 50 encontrado');

            const valida = await bcrypt.compare(
                'arbitro50',
                usuario.contrasena
            );

            console.log('Contraseña correcta:', valida);

        } else {

            console.log('Arbitro 50 no encontrado');

        }
    }

} catch (error) {

    console.error(error.message);

} finally {

    await mongoose.disconnect();

}
