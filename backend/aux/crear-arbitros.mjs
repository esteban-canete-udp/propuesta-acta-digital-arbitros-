import 'dotenv/config';
import mongoose from 'mongoose';

try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB conectado');

    const coleccion = mongoose.connection.collection('arbitros');

    const categorias = ['nacional', 'regional', 'mundial'];

    for (let i = 1; i <= 60; i++) {

        const arbitro = {
            id: i,
            nombre: `arbitro ${i}`,
            categoria: categorias[(i - 1) % 3],
            experiencia: Math.floor(Math.random() * 20) + 1,
            partidos: Math.floor(Math.random() * 700) + 1
        };

        await coleccion.updateOne(
            { id: i },
            { $setOnInsert: arbitro },
            { upsert: true }
        );

        console.log(`Arbitro ${i} listo`);
    }

    console.log('tarea lista');

    console.log(
        'Todos los arbitros:',
        await coleccion.countDocuments()
    );

} catch (error) {
    console.error(error.message);
    process.exitCode = 1;

} finally {
    await mongoose.disconnect();
}
