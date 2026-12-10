import session from 'express-session';
import MongoStore from 'connect-mongo';
import authRoutes from './rutas/auth.mjs';
import express from 'express';
import 'dotenv/config';
import mongoose from 'mongoose';
import { Equipo } from './equipo.mjs';
import { Arbitro } from './modelos/arbitro.mjs';
const app = express();

// Permite recibir información JSON
app.use(express.json());

app.use(session({
    name: 'futbolero.sid',

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        dbName: process.env.DB_NAME || 'actagol',
        collectionName: 'sesiones'
    }),

    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 2
    }
}));

app.use('/api/auth', authRoutes);
// Comprobar que el servidor funciona
app.get('/api/salud', (req, res) => {
    res.json({ ok: true });
});

// Consultar todos los equipos
app.get('/api/equipos', async (req, res) => {
    try {
        const equipos = await Equipo.find();
        res.json(equipos);
    } catch (error) {
        res.status(500).json({ error: 'Error al consultar equipos' });
    }
});

// Registrar un equipo
app.post('/api/equipos', async (req, res) => {
    try {
        const { nombre, categoria } = req.body;

        if (typeof nombre !== 'string' || !nombre.trim()) {
            return res.status(400).json({
                error: 'El nombre es obligatorio'
            });
        }

        const equipo = await Equipo.create({
            nombre,
            categoria
        });

        res.status(201).json(equipo);
    } catch (error) {
        res.status(400).json({
            error: 'No se pudo registrar el equipo'
        });
    }
});

// Conectar MongoDB e iniciar Express
try {
    await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'actagol'
});
    console.log('MongoDB conectado a Express');
   app.listen(process.env.PORT || 3000, '127.0.0.1', () => {
     console.log(`Servidor listo en http://localhost:${process.env.PORT || 3000}`);
    });

} catch (error) {
    console.error('Error al conectar MongoDB:', error.message);
    process.exit(1);
}
app.get('/api/arbitros', async (req, res) => {

    const arbitros = await Arbitro.find();

    res.json(arbitros);


});
