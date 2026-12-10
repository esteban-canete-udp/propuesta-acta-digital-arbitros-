import mongoose from 'mongoose';

const esquema = new mongoose.Schema({

    id: Number,
    nombre: String,
    categoria: String,
    experiencia: Number,
    partidos: Number

});

export const Arbitro = mongoose.model(
    'Arbitro', esquema, 'arbitros'
);
