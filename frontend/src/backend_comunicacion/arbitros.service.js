
import { apiGet } from './api.js';

// Obtener todos los árbitros desde el backend y la base de mongo
export async function obtenerArbitros() {
    return await apiGet('/arbitros');
}
