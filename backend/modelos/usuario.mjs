import mongoose from 'mongoose';

const esquema = new mongoose.Schema({

    nombre: {
        type: String,
        required: true
    },

    correo: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    contrasena: {
        type: String,
        required: true,
        select: false
    },

    rol: {
    type: String,
    enum: ['pendiente', 'arbitro', 'coordinador', 'administrador'],
    default: 'pendiente',
    required: true 
     },

    arbitroId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Arbitro'
    }

});

export const Usuario = mongoose.model(
    'Usuario', esquema, 'usuarios'
);
