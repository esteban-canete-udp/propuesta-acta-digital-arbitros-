import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

try {

    await mongoose.connect(process.env.MONGODB_URI);

    const original = mongoose.connection.useDb('actagol');
    const pruebas = mongoose.connection.useDb('actagol_pruebas');

    const arbitros = await original.collection('arbitros')
        .find().toArray();

    for (const arbitro of arbitros) {

        await pruebas.collection('arbitros').updateOne(
            { _id: arbitro._id },
            { $setOnInsert: arbitro },
            { upsert: true }
        );

        const correo = `arbitro${arbitro.id}@example.com`;
        const clave = `arbitro${arbitro.id}`;

        const contrasena = await bcrypt.hash(clave, 10);

        await pruebas.collection('usuarios').updateOne(
            { correo: correo },
            {
                $set: {
                    nombre: arbitro.nombre,
                    correo: correo,
                    contrasena: contrasena,
                    rol: 'arbitro',
                    arbitroId: arbitro._id
                }
            },
            { upsert: true }
        );

        console.log(`Arbitro ${arbitro.id} preparado`);

    }

    console.log('Base de pruebas preparada');

} catch (error) {

    console.error(error.message);

} finally {

    await mongoose.disconnect();

}
