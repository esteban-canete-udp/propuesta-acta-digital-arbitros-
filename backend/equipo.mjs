
import mongoose from 'mongoose';

const equipoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    categoria: {
        type: String,
        trim: true
    }
});

export const Equipo = mongoose.model('Equipo', equipoSchema);
