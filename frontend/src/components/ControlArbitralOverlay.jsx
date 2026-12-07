import React, { useState, useEffect, useMemo } from "react";

// ============================================================================
// 1. BASE DE DATOS DETERMINÍSTICA ACTAGOL (ESCALA EXACTA DEL HITO 3)
//    - 8 Competiciones | 60 Árbitros | 120 Equipos | 1.000 Jugadores exactos
//    - Exportados para usarlos también en tu backend_comunicacion o seed
// ============================================================================

export const COMPETICIONES_8 = [
  "Campeonato Nacional",
  "Copa Chile",
  "Segunda División",
  "Torneo Femenino",
  "Sub-20 Nacional",
  "Liga Amateur",
  "Copa Regional",
  "Supercopa",
];

const NOMBRES_BASE = [
  "Mateo", "Sebastián", "Benjamín", "Martín", "Lucas", "Tomás", "Joaquín", "Vicente",
  "Agustín", "Matías", "Diego", "Nicolás", "Felipe", "Cristóbal", "Ignacio", "Gabriel",
  "Rodrigo", "Andrés", "Fernando", "Pablo", "Camila", "Valentina", "Sofía", "Isidora",
  "Constanza", "Catalina", "Francisca", "Javiera", "Daniela", "Antonia",
];

const APELLIDOS_BASE = [
  "González", "Muñoz", "Rojas", "Díaz", "Pérez", "Soto", "Contreras", "Silva",
  "Martínez", "Sepúlveda", "Morales", "Rodríguez", "López", "Fuentes", "Hernández",
  "Torres", "Araya", "Flores", "Espinoza", "Valenzuela", "Castillo", "Ramírez",
  "Reyes", "Gutiérrez", "Castro", "Vargas", "Álvarez", "Vásquez", "Tapia", "Fernández",
];

// Primeros 20 clubes coinciden con los nombres reales de tu app FUTBOLERO
const CLUBES_PRINCIPALES = [
  "Colo-Colo", "Universidad de Chile", "Universidad Católica", "Unión Española",
  "Palestino", "Audax Italiano", "Everton", "Santiago Wanderers",
  "O'Higgins", "Coquimbo Unido", "Huachipato", "Cobresal",
  "Ñublense", "Deportes Iquique", "Unión La Calera", "Deportes Antofagasta",
  "Cobreloa", "Rangers de Talca", "Deportes Temuco", "San Marcos de Arica",
];

const PREFIJOS_CLUB = [
  "Atlético", "Deportivo", "Unión", "Real", "Club",
  "Sporting", "Juventud", "Estrella", "Huracán", "Municipal",
];

const ZONAS_CLUB = [
  "Norte", "Sur", "Central", "Cordillera", "Pacífico",
  "Maipú", "Ñuñoa", "San Bernardo", "Valparaíso", "Concepción",
];

const POSICIONES_PLANTEL = [
  "Arquero",
  "Defensa", "Defensa", "Defensa", "Defensa",
  "Mediocampista", "Mediocampista", "Mediocampista",
  "Delantero", "Delantero", "Delantero",
  "Arquero", "Defensa", "Mediocampista", "Mediocampista", "Delantero",
];

const CATEGORIAS_ARBITRO = ["FIFA", "Primera A", "Primera B", "Regional Pro", "Formativo"];

/** Genera exactamente 60 árbitros determinísticos. */
function construirArbitros60() {
  const base = [
    { id: 1, nombre: "Arbitro", categoria: "FIFA", partidosDirigidos: 142, tarjetasPromedio: 4.3 },
    { id: 2, nombre: "Piero Maza", categoria: "FIFA", partidosDirigidos: 128, tarjetasPromedio: 4.8 },
    { id: 3, nombre: "Cristián Garay", categoria: "Primera A", partidosDirigidos: 96, tarjetasPromedio: 3.9 },
    { id: 4, nombre: "María Belén Carvajal", categoria: "FIFA", partidosDirigidos: 110, tarjetasPromedio: 3.4 },
  ];
  for (let i = 5; i <= 60; i++) {
    const n = NOMBRES_BASE[(i * 5 + 1) % NOMBRES_BASE.length];
    const a1 = APELLIDOS_BASE[(i * 7 + 3) % APELLIDOS_BASE.length];
    const a2 = APELLIDOS_BASE[(i * 11 + 5) % APELLIDOS_BASE.length];
    base.push({
      id: i,
      nombre: `${n} ${a1} ${a2.charAt(0)}.`,
      categoria: CATEGORIAS_ARBITRO[i % CATEGORIAS_ARBITRO.length],
      partidosDirigidos: 20 + ((i * 13) % 90),
      tarjetasPromedio: Number((2.5 + ((i * 7) % 32) / 10).toFixed(1)),
    });
  }
  return base;
}

/** Genera exactamente 120 equipos distribuidos en las 8 competiciones. */
function construirEquipos120() {
  return Array.from({ length: 120 }, (_, i) => {
    const id = i + 1;
    const nombre =
      i < CLUBES_PRINCIPALES.length
        ? CLUBES_PRINCIPALES[i]
        : `${PREFIJOS_CLUB[(i - 20) % PREFIJOS_CLUB.length]} ${
            ZONAS_CLUB[Math.floor((i - 20) / PREFIJOS_CLUB.length) % ZONAS_CLUB.length]
          }`;
    return {
      id,
      nombre,
      competicion: COMPETICIONES_8[i % COMPETICIONES_8.length],
    };
  });
}

/**
 * Genera exactamente 1.000 jugadores determinísticos con nombre "Jugador 1" ... "Jugador 1000":
 * - Equipos 1..20: 16 jugadores c/u (11 titulares + 5 suplentes) = 320
 * - Equipos 21..100: 7 jugadores c/u = 560
 * - Equipos 101..120: 6 jugadores c/u = 120
 * Total exacto = 1.000 jugadores.
 */
function construirJugadores1000(equipos) {
  const lista = [];
  let jId = 1;
  for (const eq of equipos) {
    const cantidad = eq.id <= 20 ? 16 : eq.id <= 100 ? 7 : 6;
    const limTitulares = cantidad >= 11 ? 11 : 5;
    for (let i = 1; i <= cantidad; i++) {
      // 1 jugador inhabilitado por equipo activo para demostrar validación arbitral
      const habilitado = eq.id <= 20 ? i !== 16 : !(eq.id % 4 === 0 && i === cantidad);
      lista.push({
        id: jId,
        nombre: `Jugador ${jId}`, // contador global: Jugador 1 ... Jugador 1000
        dorsal: i, // el dorsal sigue siendo por equipo
        posicion: POSICIONES_PLANTEL[(i - 1) % POSICIONES_PLANTEL.length],
        equipoId: eq.id,
        equipoNombre: eq.nombre,
        esTitular: i <= limTitulares,
        esCapitan: i === (cantidad >= 11 ? 5 : 1),
        habilitado,
      });
      jId++;
    }
  }
  return lista;
}

export const ARBITROS_60 = construirArbitros60();
export const EQUIPOS_120 = construirEquipos120();
export const JUGADORES_1000 = construirJugadores1000(EQUIPOS_120);

const buscarJugadorId = (equipoId, dorsal) =>
  JUGADORES_1000.find((j) => j.equipoId === equipoId && j.dorsal === dorsal)?.id || null;

// Cuentas de prueba por rol (Hito 3)
export const CUENTAS_PRUEBA_HITO3 = {
  arbitro: { id: "u-arb-1", nombre: "Arbitro", rol: "arbitro", rolLabel: "Árbitro", arbitroId: 1 },
  coordinador: { id: "u-coord-1", nombre: "Andrea Valdés", rol: "coordinador", rolLabel: "Coordinador", arbitroId: null },
  admin: { id: "u-admin-1", nombre: "Rodrigo Mena", rol: "administrador", rolLabel: "Administrador", arbitroId: null },
};

// Partidos iniciales de respaldo (si tu componente padre aún no pasa partidosExternos)
const PARTIDOS_DEFAULT = [
  {
    id: 1,
    fechaISO: "2026-12-02",
    hora: "19:30",
    competicion: "Campeonato Nacional",
    cancha: "Estadio Monumental",
    equipoLocalId: 1,
    equipoVisitaId: 2,
    arbitroId: 1,
    asistentesIds: [2, 3],
    estado: "2° Tiempo",
    actaCerrada: false,
    segundosTranscurridos: 3660,
    validacionLocal: true,
    validacionVisita: true,
    validacionArbitros: true,
    observacionesCierre: "",
    fechaCierre: null,
    eventos: [
      { id: 101, periodo: "1° Tiempo", minuto: 24, equipoId: 1, tipo: "Gol", jugadorId: buscarJugadorId(1, 9), observacion: "Remate dentro del área.", autorRegistro: "Arbitro" },
      { id: 102, periodo: "1° Tiempo", minuto: 41, equipoId: 2, tipo: "Tarjeta Amarilla", jugadorId: buscarJugadorId(2, 4), observacion: "Falta táctica (prueba 2ª amarilla).", autorRegistro: "Arbitro" },
      { id: 103, periodo: "2° Tiempo", minuto: 55, equipoId: 2, tipo: "Gol", jugadorId: buscarJugadorId(2, 10), observacion: "Tiro libre directo.", autorRegistro: "Arbitro" },
    ],
    correcciones: [],
  },
  {
    id: 2,
    fechaISO: "2026-12-07",
    hora: "18:00",
    competicion: "Campeonato Nacional",
    cancha: "Estadio Claro Arena",
    equipoLocalId: 3,
    equipoVisitaId: 1,
    arbitroId: 1,
    asistentesIds: [5, 6],
    estado: "No iniciado",
    actaCerrada: false,
    segundosTranscurridos: 0,
    validacionLocal: false,
    validacionVisita: false,
    validacionArbitros: true,
    observacionesCierre: "",
    fechaCierre: null,
    eventos: [],
    correcciones: [],
  },
  {
    id: 3,
    fechaISO: "2026-12-06",
    hora: "15:00",
    competicion: "Campeonato Nacional",
    cancha: "Estadio Santa Laura",
    equipoLocalId: 4,
    equipoVisitaId: 9,
    arbitroId: 1,
    asistentesIds: [7, 8],
    estado: "Finalizado",
    actaCerrada: true,
    segundosTranscurridos: 5400,
    validacionLocal: true,
    validacionVisita: true,
    validacionArbitros: true,
    observacionesCierre: "Encuentro finalizado sin incidencias graves.",
    fechaCierre: "06/12/2026 16:55",
    eventos: [
      { id: 301, periodo: "1° Tiempo", minuto: 19, equipoId: 4, tipo: "Gol", jugadorId: buscarJugadorId(4, 9), observacion: "Cabezazo en tiro de esquina.", autorRegistro: "Arbitro" },
      { id: 302, periodo: "2° Tiempo", minuto: 67, equipoId: 9, tipo: "Gol", jugadorId: buscarJugadorId(9, 10), observacion: "Penal convertido.", autorRegistro: "Arbitro" },
      { id: 303, periodo: "2° Tiempo", minuto: 84, equipoId: 4, tipo: "Gol", jugadorId: buscarJugadorId(4, 11), observacion: "Contraataque.", autorRegistro: "Arbitro" },
    ],
    correcciones: [
      {
        version: 2,
        fecha: "06/12/2026 17:30",
        responsable: "Andrea Valdés (Coordinadora)",
        motivo: "Precisión de minuto oficial",
        detalle: "Se confirma por informe del 4° árbitro el gol de penal al minuto 67'.",
      },
    ],
  },
  {
    id: 4,
    fechaISO: "2026-12-06",
    hora: "20:00",
    competicion: "Torneo Femenino",
    cancha: "Estadio Sausalito",
    equipoLocalId: 7,
    equipoVisitaId: 8,
    arbitroId: 2, // Piero Maza (para probar bloqueo de permisos)
    asistentesIds: [9, 10],
    estado: "No iniciado",
    actaCerrada: false,
    segundosTranscurridos: 0,
    validacionLocal: false,
    validacionVisita: false,
    validacionArbitros: true,
    observacionesCierre: "",
    fechaCierre: null,
    eventos: [],
    correcciones: [],
  },
];

// ============================================================================
// 2. ADAPTADOR AUTOMÁTICO PARA TUS PARTIDOS ACTUALES (SIN REESCRIBIR DATOS_MOCK)
//    Si le pasas tu DATOS_MOCK actual (aunque solo tenga nombres de equipos),
//    esta función los liga automáticamente a los 120 equipos, 60 árbitros y 1.000 jugadores.
// ============================================================================

export function normalizarPartidosParaHito3(partidosExternos) {
  if (!Array.isArray(partidosExternos) || partidosExternos.length === 0) {
    return PARTIDOS_DEFAULT;
  }
  return partidosExternos.map((p, index) => {
    const nombreLocal = p.equipoLocal || p.local || p.equipo1 || "";
    const nombreVisita = p.equipoVisita || p.visitante || p.visita || p.equipo2 || "";

    const eqLocal =
      EQUIPOS_120.find((e) => e.id === p.equipoLocalId) ||
      EQUIPOS_120.find((e) => e.nombre.toLowerCase() === String(nombreLocal).toLowerCase()) ||
      EQUIPOS_120[(index * 2) % 20];

    const eqVisita =
      EQUIPOS_120.find((e) => e.id === p.equipoVisitaId) ||
      EQUIPOS_120.find((e) => e.nombre.toLowerCase() === String(nombreVisita).toLowerCase()) ||
      EQUIPOS_120[(index * 2 + 1) % 20];

    const arbitro =
      ARBITROS_60.find((a) => a.id === p.arbitroId) ||
      ARBITROS_60[index % 4];

    const estadoRaw = String(p.estado || "").toLowerCase();
    const esEnVivo = estadoRaw === "en_vivo" || estadoRaw === "en vivo" || Boolean(p.enVivo);
    const esFinalizado = estadoRaw === "finalizado" || Boolean(p.actaCerrada);
    const minutoInicial = Number.parseInt(String(p.minuto ?? "").replace(/\D/g, ""), 10);
    const segundosPorDefecto = esFinalizado
      ? 5400
      : esEnVivo
      ? (Number.isFinite(minutoInicial) && minutoInicial > 0 ? minutoInicial * 60 : 3660)
      : 0;
    const estadoNormalizado = esFinalizado
      ? "Finalizado"
      : esEnVivo
      ? (segundosPorDefecto >= 2700 ? "2° Tiempo" : "1° Tiempo")
      : p.estado || "No iniciado";

    // Si DATOS_MOCK trae goles iniciales sin cronología, los creamos para reflejar el marcador real
    let eventosIniciales = Array.isArray(p.eventos) ? p.eventos : [];
    if (eventosIniciales.length === 0) {
      const golesL = Number(p.golesLocal ?? p.marcadorLocal ?? 0);
      const golesV = Number(p.golesVisitante ?? p.golesVisita ?? p.marcadorVisitante ?? 0);
      const generados = [];
      const minTope = Math.max(15, Math.floor(segundosPorDefecto / 60) - 1 || 40);

      for (let g = 0; g < golesL; g++) {
        const minGol = Math.min(20 + g * 18, minTope);
        generados.push({
          id: (p.id ?? index + 1) * 1000 + g + 1,
          periodo: minGol >= 45 ? "2° Tiempo" : "1° Tiempo",
          minuto: minGol,
          equipoId: eqLocal.id,
          tipo: "Gol",
          jugadorId: buscarJugadorId(eqLocal.id, 9 + (g % 3)),
          observacion: "Gol sincronizado desde marcador inicial.",
          autorRegistro: arbitro.nombre,
        });
      }
      for (let g = 0; g < golesV; g++) {
        const minGol = Math.min(35 + g * 20, minTope);
        generados.push({
          id: (p.id ?? index + 1) * 1000 + 50 + g + 1,
          periodo: minGol >= 45 ? "2° Tiempo" : "1° Tiempo",
          minuto: minGol,
          equipoId: eqVisita.id,
          tipo: "Gol",
          jugadorId: buscarJugadorId(eqVisita.id, 10 - (g % 3)),
          observacion: "Gol sincronizado desde marcador inicial.",
          autorRegistro: arbitro.nombre,
        });
      }
      eventosIniciales = generados.sort((a, b) => a.minuto - b.minuto);
    }

    return {
      id: p.id ?? index + 1,
      fechaISO: p.fechaISO || p.fecha || "2026-12-06",
      hora: p.hora || "18:00",
      competicion: p.competicion || p.torneo || p.liga || "Campeonato Nacional",
      cancha: p.cancha || p.estadio || (eqLocal.id === 1 ? "Estadio Monumental" : "Estadio Municipal N°1"),
      equipoLocalId: eqLocal.id,
      equipoVisitaId: eqVisita.id,
      arbitroId: arbitro.id,
      asistentesIds: p.asistentesIds || [((arbitro.id) % 60) + 1, ((arbitro.id + 1) % 60) + 1],
      estado: estadoNormalizado,
      actaCerrada: Boolean(p.actaCerrada || esFinalizado),
      segundosTranscurridos: p.segundosTranscurridos ?? segundosPorDefecto,
      validacionLocal: Boolean(p.validacionLocal ?? esEnVivo),
      validacionVisita: Boolean(p.validacionVisita ?? esEnVivo),
      validacionArbitros: p.validacionArbitros ?? true,
      observacionesCierre: p.observacionesCierre || "",
      fechaCierre: p.fechaCierre || null,
      eventos: eventosIniciales,
      correcciones: Array.isArray(p.correcciones) ? p.correcciones : [],
    };
  });
}

const STORAGE_KEY_PARTIDOS = "futbolero_actagol_hito3_partidos_v3";
const STORAGE_KEY_JUGADORES = "futbolero_actagol_hito3_jugadores_v3";

function calcularMarcadorDesdeGoles(partido) {
  let local = 0;
  let visita = 0;
  for (const ev of partido.eventos || []) {
    if (ev.tipo === "Gol") {
      if (ev.equipoId === partido.equipoLocalId) local += 1;
      if (ev.equipoId === partido.equipoVisitaId) visita += 1;
    }
  }
  return { local, visita };
}

function calcularEstadosDisciplinarios(eventos) {
  const amarillas = {};
  const expulsados = new Set();
  for (const ev of eventos || []) {
    if (!ev.jugadorId) continue;
    if (ev.tipo === "Tarjeta Amarilla") {
      amarillas[ev.jugadorId] = (amarillas[ev.jugadorId] || 0) + 1;
      if (amarillas[ev.jugadorId] >= 2) expulsados.add(ev.jugadorId);
    }
    if (ev.tipo === "Tarjeta Roja" || ev.expulsadoPorDobleAmarilla) {
      expulsados.add(ev.jugadorId);
    }
  }
  return { amarillas, expulsados };
}

function formatearReloj(segs) {
  const m = Math.floor(segs / 60);
  const s = segs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function fechaAhoraTexto() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
const ESTILOS_OVERLAY = `
  .ca-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    overflow-y: auto;
    padding: 20px 14px;
    background: rgba(0, 0, 0, 0.72);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    color: #f4f4f5;
    box-sizing: border-box;
  }
  .ca-overlay *, .ca-overlay *::before, .ca-overlay *::after {
    box-sizing: border-box;
  }
  .ca-modal {
    width: 100%;
    max-width: 820px;
    margin: auto;
    background: #141414;
    border: 1.5px solid #a3e635;
    border-radius: 16px;
    padding: 20px 22px;
    box-shadow: 0 0 34px rgba(163, 230, 53, 0.24), 0 24px 60px rgba(0, 0, 0, 0.85);
    position: relative;
  }
  .ca-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid rgba(163, 230, 53, 0.65);
  }
  .ca-title {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
    color: #a3e635;
    letter-spacing: -0.01em;
  }
  .ca-subtitle {
    margin: 3px 0 0;
    font-size: 11px;
    color: #a1a1aa;
  }
  .ca-close-btn {
    background: transparent;
    border: 1px solid #333;
    color: #a3e635;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    font-size: 16px;
    font-weight: 800;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .ca-close-btn:hover {
    background: #a3e635;
    color: #000;
  }
  .ca-role-strip {
    margin-top: 12px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: #090909;
    border: 1px solid #262626;
    border-radius: 10px;
    padding: 8px 12px;
    font-size: 11px;
  }
  .ca-role-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .ca-pill {
    border: 1px solid #333;
    background: #171717;
    color: #d4d4d8;
    border-radius: 8px;
    padding: 4px 10px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .ca-pill.active {
    background: #a3e635;
    color: #000;
    border-color: #a3e635;
  }
  .ca-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
  }
  .ca-tab {
    border: 1px solid #2e2e2e;
    background: #1c1c1c;
    color: #d4d4d8;
    border-radius: 9px;
    padding: 8px 13px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .ca-tab:hover {
    border-color: #a3e635;
    color: #fff;
  }
  .ca-tab.active {
    background: #a3e635;
    color: #000;
    border-color: #a3e635;
  }
  .ca-banner-lock {
    margin-top: 12px;
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.45);
    color: #fde68a;
    border-radius: 10px;
    padding: 10px 12px;
    font-size: 12px;
    line-height: 1.45;
  }
  .ca-select, .ca-input, .ca-textarea {
    width: 100%;
    background: #080808;
    border: 1px solid #333;
    color: #fff;
    border-radius: 9px;
    padding: 9px 11px;
    font-size: 12.5px;
    outline: none;
    transition: border-color 0.15s ease;
  }
  .ca-select:focus, .ca-input:focus, .ca-textarea:focus {
    border-color: #a3e635;
  }
  .ca-select:disabled, .ca-input:disabled, .ca-textarea:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .ca-scoreboard {
    margin-top: 14px;
    background: #000;
    border: 1.5px solid #5b7d21;
    border-radius: 12px;
    padding: 16px 14px;
  }
  .ca-score-grid {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 12px;
  }
  .ca-team-side {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .ca-team-side.local { justify-content: flex-end; text-align: right; }
  .ca-team-side.visita { justify-content: flex-start; text-align: left; }
  .ca-team-name {
    font-size: 14px;
    font-weight: 800;
    text-transform: uppercase;
    color: #fff;
  }
  .ca-score-num {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 30px;
    font-weight: 900;
    color: #a3e635;
  }
  .ca-clock-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 112px;
  }
  .ca-clock {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 24px;
    font-weight: 900;
    color: #fff;
  }
  .ca-status-badge {
    margin-top: 4px;
    background: #334514;
    color: #a3e635;
    border-radius: 999px;
    padding: 3px 11px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .ca-meta-line {
    margin-top: 10px;
    text-align: center;
    font-size: 11px;
    color: #a1a1aa;
  }
  .ca-btn-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 12px;
  }
  .ca-btn-lime {
    width: 100%;
    background: #a3e635;
    color: #000;
    border: none;
    border-radius: 9px;
    padding: 11px 14px;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .ca-btn-lime:hover:not(:disabled) { background: #bef264; }
  .ca-btn-lime:disabled { opacity: 0.4; cursor: not-allowed; }
  .ca-btn-red {
    width: 100%;
    background: #dc2626;
    color: #fff;
    border: none;
    border-radius: 9px;
    padding: 11px 14px;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .ca-btn-red:hover:not(:disabled) { background: #ef4444; }
  .ca-btn-red:disabled { opacity: 0.4; cursor: not-allowed; }
  .ca-btn-ghost {
    width: 100%;
    background: #1c1c1c;
    color: #e4e4e7;
    border: 1px solid #3f3f46;
    border-radius: 9px;
    padding: 10px 14px;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .ca-btn-ghost:hover:not(:disabled) {
    border-color: #a3e635;
    color: #a3e635;
  }
  .ca-btn-ghost:disabled { opacity: 0.4; cursor: not-allowed; }
  .ca-box {
    margin-top: 14px;
    background: #1b1b1b;
    border: 1px solid #2b2b2b;
    border-radius: 12px;
    padding: 14px;
  }
  .ca-box-title {
    margin: 0 0 10px;
    font-size: 13px;
    font-weight: 800;
    color: #a3e635;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .ca-grid-4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .ca-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  .ca-event-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    background: #0a0a0a;
    border: 1px solid #262626;
    border-radius: 9px;
    padding: 9px 11px;
    margin-top: 8px;
    font-size: 12px;
  }
  .ca-min-tag {
    background: #222d10;
    color: #a3e635;
    font-family: ui-monospace, monospace;
    font-weight: 800;
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 11px;
  }
  .ca-err {
    margin-top: 8px;
    color: #f87171;
    font-size: 12px;
    font-weight: 600;
  }
  .ca-roster-list {
    max-height: 290px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-right: 4px;
  }
  .ca-player-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #0a0a0a;
    border: 1px solid #262626;
    border-radius: 8px;
    padding: 7px 10px;
    font-size: 12px;
  }
  .ca-player-row.blocked {
    border-color: rgba(239, 68, 68, 0.45);
    background: rgba(127, 29, 29, 0.18);
  }
  .ca-badge-ok {
    background: #263510;
    color: #a3e635;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
  }
  .ca-badge-no {
    background: rgba(239, 68, 68, 0.2);
    color: #fca5a5;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
  }
  .ca-table-wrap {
    overflow-x: auto;
    margin-top: 10px;
  }
  .ca-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    text-align: left;
  }
  .ca-table th {
    color: #a3e635;
    font-size: 10.5px;
    text-transform: uppercase;
    padding: 8px 6px;
    border-bottom: 1px solid #333;
  }
  .ca-table td {
    padding: 8px 6px;
    border-bottom: 1px solid #222;
    color: #e4e4e7;
  }
  .ca-confirm-backdrop {
    position: fixed;
    inset: 0;
    z-index: 10001;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.78);
    backdrop-filter: blur(4px);
    padding: 16px;
  }
  .ca-confirm-card {
    width: 100%;
    max-width: 430px;
    background: #1c1c1c;
    border: 1.5px solid #a3e635;
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 0 28px rgba(163, 230, 53, 0.25);
  }
  .ca-toast {
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 10002;
    background: #141d09;
    border: 1.5px solid #a3e635;
    color: #a3e635;
    padding: 11px 16px;
    border-radius: 11px;
    font-size: 12px;
    font-weight: 700;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.7);
  }
  .ca-toast.warn {
    background: #231908;
    border-color: #f59e0b;
    color: #fde68a;
  }
  @media (max-width: 640px) {
    .ca-grid-4 { grid-template-columns: 1fr 1fr; }
    .ca-grid-2 { grid-template-columns: 1fr; }
    .ca-btn-row { grid-template-columns: 1fr; }
    .ca-score-grid { grid-template-columns: 1fr; text-align: center; }
    .ca-team-side.local, .ca-team-side.visita { justify-content: center; text-align: center; }
    .ca-modal { padding: 15px; }
  }
  @media print {
    .ca-no-print { display: none !important; }
    .ca-overlay { position: static; background: #fff; backdrop-filter: none; padding: 0; }
    .ca-modal { border: none; box-shadow: none; background: #fff; color: #111; max-width: 100%; }
  }
`;

export default function ControlArbitralOverlay({
  abierto,
  onCerrar,
  usuario = null,
  partidosExternos = null,
  partidoInicialId = null,
  tabInicial = "control",
  onSincronizarPartido = null, 
  permitirCambioRolDemo = false, 
}) {

  const esModoStandalone = abierto === undefined;
  const [abiertoLocal, setAbiertoLocal] = useState(true);
  const estaAbierto = esModoStandalone ? abiertoLocal : Boolean(abierto);

  // En modo standalone o demo permite probar roles; en producción usa el usuario real del login
  const [usuarioDemo, setUsuarioDemo] = useState(usuario || CUENTAS_PRUEBA_HITO3.arbitro);
  const mostrarSelectorRoles = esModoStandalone || permitirCambioRolDemo;
  const usuarioActivo = mostrarSelectorRoles ? usuarioDemo : usuario;

  // Persistencia local inmediata (preparada para conectar con tu backend_comunicacion/)
  const [partidos, setPartidos] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY_PARTIDOS);
      if (guardado) {
        const data = JSON.parse(guardado);
        if (Array.isArray(data) && data.length > 0) return data;
      }
    } catch (e) {
      // Si localStorage no está disponible, usa datos iniciales
    }
    return normalizarPartidosParaHito3(partidosExternos);
  });

  const [jugadores, setJugadores] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY_JUGADORES);
      if (guardado) {
        const data = JSON.parse(guardado);
        // Solo acepta la caché si son exactamente los 1.000 "Jugador N" generados.
        // Cualquier caché antigua con nombres reales se descarta automáticamente.
        const valido =
          Array.isArray(data) &&
          data.length === 1000 &&
          data.every((j) => j.nombre === `Jugador ${j.id}`);
        if (valido) return data;
      }
    } catch (e) {
      // Fallback en memoria
    }
    return JUGADORES_1000;
  });

  const [partidoId, setPartidoId] = useState(partidoInicialId || partidos[0]?.id || 1);
  const [tab, setTab] = useState(tabInicial);

  // Formulario de evento en cronología
  const [periodo, setPeriodo] = useState("1° Tiempo");
  const [minuto, setMinuto] = useState(1);
  const [equipoEventoId, setEquipoEventoId] = useState(1);
  const [tipoEvento, setTipoEvento] = useState("Gol");
  const [jugadorId, setJugadorId] = useState("");
  const [jugadorEntraId, setJugadorEntraId] = useState("");
  const [observacion, setObservacion] = useState("");
  const [errorForm, setErrorForm] = useState("");

  // Observaciones de cierre + Correcciones Coordinador
  const [obsCierre, setObsCierre] = useState("");
  const [motivoCorr, setMotivoCorr] = useState("");
  const [detalleCorr, setDetalleCorr] = useState("");

  // Filtros de la pestaña Admin (1.000 jugadores y 60 árbitros)
  const [adminSubTab, setAdminSubTab] = useState("jugadores");
  const [adminBusqueda, setAdminBusqueda] = useState("");
  const [adminEquipoFiltro, setAdminEquipoFiltro] = useState("todos");
  const [adminPagina, setAdminPagina] = useState(1);

  // Modal de confirmación interno + Toast (nunca usa window.alert / window.confirm)
  const [confirmModal, setConfirmModal] = useState(null);
  const [toast, setToast] = useState(null);

  const mostrarToast = (texto, tipo = "ok") => {
    setToast({ texto, tipo, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Guardar cambios automáticamente en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PARTIDOS, JSON.stringify(partidos));
    } catch (e) {
    }
  }, [partidos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_JUGADORES, JSON.stringify(jugadores));
    } catch (e) {
      // Ignora error de cuota
    }
  }, [jugadores]);

  // Sincroniza partido inicial cuando el usuario hace clic en una tarjeta del Inicio
  useEffect(() => {
    if (partidoInicialId) setPartidoId(partidoInicialId);
  }, [partidoInicialId]);

  useEffect(() => {
    if (tabInicial) setTab(tabInicial);
  }, [tabInicial]);

  // Cerrar con tecla ESC
  useEffect(() => {
    if (!estaAbierto) return;
    const handleEsc = (e) => {
      if (e.key === "Escape" && !confirmModal) {
        if (esModoStandalone) setAbiertoLocal(false);
        else if (onCerrar) onCerrar();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [estaAbierto, confirmModal, esModoStandalone, onCerrar]);

  // Cronómetro en vivo para partidos en 1° o 2° Tiempo
  useEffect(() => {
    if (!estaAbierto) return;
    const timer = setInterval(() => {
      setPartidos((prev) => {
        const hayVivo = prev.some((p) => p.estado === "1° Tiempo" || p.estado === "2° Tiempo");
        if (!hayVivo) return prev;
        return prev.map((p) =>
          p.estado === "1° Tiempo" || p.estado === "2° Tiempo"
            ? { ...p, segundosTranscurridos: (p.segundosTranscurridos || 0) + 1 }
            : p
        );
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [estaAbierto]);

  const partido = partidos.find((p) => p.id === partidoId) || partidos[0];
  const local = EQUIPOS_120.find((e) => e.id === partido.equipoLocalId);
  const visita = EQUIPOS_120.find((e) => e.id === partido.equipoVisitaId);
  const arbitroPrincipal = ARBITROS_60.find((a) => a.id === partido.arbitroId);

  const marcador = useMemo(() => calcularMarcadorDesdeGoles(partido), [partido]);
  const { amarillas, expulsados } = useMemo(
    () => calcularEstadosDisciplinarios(partido.eventos),
    [partido.eventos]
  );

  // Sincroniza selects del formulario al cambiar de partido
  useEffect(() => {
    const esSegundo = partido.estado === "2° Tiempo";
    const minutoActual = Math.floor((partido.segundosTranscurridos || 0) / 60);
    setEquipoEventoId(partido.equipoLocalId);
    setPeriodo(esSegundo ? "2° Tiempo" : "1° Tiempo");
    setMinuto(esSegundo ? Math.max(46, minutoActual) : Math.max(1, minutoActual || 1));
    setJugadorId("");
    setJugadorEntraId("");
    setErrorForm("");
    setObsCierre(partido.observacionesCierre || "");
  }, [partido.id, partido.equipoLocalId, partido.estado]);

  // Permisos diferenciados Hito 3
  const esArbitroDesignado =
    usuarioActivo?.rol === "arbitro" &&
    usuarioActivo?.numeroArbitro === partido.arbitroId;
    console.log("Numero del arbitro:", usuarioActivo?.numeroArbitro);
console.log("Arbitro asignado:", partido.arbitroId);
console.log("Permiso:", esArbitroDesignado);
  const esCoordinador = usuarioActivo?.rol === "coordinador";
  const esAdmin = usuarioActivo?.rol === "administrador";
  const enCurso = partido.estado === "1° Tiempo" || partido.estado === "2° Tiempo";
  const puedeRegistrar = esArbitroDesignado && enCurso && !partido.actaCerrada;

  const plantelLocal = useMemo(
    () => jugadores.filter((j) => j.equipoId === partido.equipoLocalId),
    [jugadores, partido.equipoLocalId]
  );
  const plantelVisita = useMemo(
    () => jugadores.filter((j) => j.equipoId === partido.equipoVisitaId),
    [jugadores, partido.equipoVisitaId]
  );
  const plantelEquipoActivo = equipoEventoId === partido.equipoLocalId ? plantelLocal : plantelVisita;
  const jugadoresHabilitadosDisponibles = useMemo(
    () => plantelEquipoActivo.filter((j) => j.habilitado && !expulsados.has(j.id)),
    [plantelEquipoActivo, expulsados]
  );

  // Helper central para actualizar un partido y notificar a tu servicio backend si existe
  const actualizarPartido = (id, fn) => {
    setPartidos((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const actualizado = fn(p);
        if (typeof onSincronizarPartido === "function") {
          try {
            onSincronizarPartido(actualizado);
          } catch (e) {
            // El backend puede estar offline durante pruebas locales
          }
        }
        return actualizado;
      })
    );
  };

  // --- Acciones del Control Arbitral ---
  const cambiarPeriodo = (nuevoEstado) => {
    if (!esArbitroDesignado || partido.actaCerrada) return;
    actualizarPartido(partido.id, (prev) => ({
      ...prev,
      estado: nuevoEstado,
      segundosTranscurridos:
        nuevoEstado === "Entretiempo" || nuevoEstado === "2° Tiempo"
          ? Math.max(prev.segundosTranscurridos || 0, 2700)
          : prev.segundosTranscurridos || 0,
    }));
    if (nuevoEstado === "2° Tiempo") {
      setPeriodo("2° Tiempo");
      setMinuto(46);
    }
    mostrarToast(`Estado cambiado a: ${nuevoEstado}`);
  };

  const registrarEvento = (e) => {
    e.preventDefault();
    setErrorForm("");

    if (!esArbitroDesignado) {
      setErrorForm("Permiso denegado: solo el árbitro designado puede registrar eventos.");
      return;
    }
    if (!enCurso || partido.actaCerrada) {
      setErrorForm("El partido debe estar en 1° o 2° Tiempo (y con acta abierta).");
      return;
    }

    const minNum = Number(minuto);
    if (!Number.isFinite(minNum) || minNum < 1 || minNum > 125) {
      setErrorForm("Ingresa un minuto válido entre 1 y 125.");
      return;
    }
    if (periodo === "1° Tiempo" && minNum > 60) {
      setErrorForm("En 1° Tiempo el minuto no puede superar 60'.");
      return;
    }
    if (periodo === "2° Tiempo" && minNum < 45) {
      setErrorForm("En 2° Tiempo el minuto debe ser igual o mayor a 45'.");
      return;
    }

    const jIdNum = Number(jugadorId);
    const jEntraNum = Number(jugadorEntraId);

    if (tipoEvento !== "Incidencia" && !jIdNum) {
      setErrorForm("Selecciona un jugador habilitado del plantel.");
      return;
    }

    const jugSel = plantelEquipoActivo.find((j) => j.id === jIdNum);
    if (jugSel && (!jugSel.habilitado || expulsados.has(jugSel.id))) {
      setErrorForm("Jugador rechazado: no está habilitado o ya fue expulsado.");
      return;
    }

    if (tipoEvento === "Cambio" && (!jEntraNum || jEntraNum === jIdNum)) {
      setErrorForm("En un cambio debes elegir jugador que sale y jugador distinto que entra.");
      return;
    }

    const dobleAmarilla =
      tipoEvento === "Tarjeta Amarilla" && jIdNum && (amarillas[jIdNum] || 0) >= 1;

    const nuevoEv = {
      id: Date.now(),
      periodo,
      minuto: minNum,
      equipoId: equipoEventoId,
      tipo: tipoEvento,
      jugadorId: jIdNum || null,
      jugadorEntraId: tipoEvento === "Cambio" ? jEntraNum : null,
      observacion: observacion.trim(),
      autorRegistro: usuarioActivo.nombre,
      expulsadoPorDobleAmarilla: Boolean(dobleAmarilla),
    };

    actualizarPartido(partido.id, (prev) => ({
      ...prev,
      eventos: [...prev.eventos, nuevoEv].sort((a, b) => a.minuto - b.minuto),
    }));

    setJugadorId("");
    setJugadorEntraId("");
    setObservacion("");

    if (dobleAmarilla) {
      mostrarToast(`2ª Amarilla para ${jugSel.nombre}: EXPULSADO automáticamente.`, "warn");
    } else if (tipoEvento === "Gol") {
      mostrarToast("Gol guardado. Marcador recalculado automáticamente.");
    } else {
      mostrarToast(`Evento "${tipoEvento}" agregado a la cronología.`);
    }
  };

  const pedirEliminarEvento = (ev) => {
    setConfirmModal({
      titulo: "Eliminar evento",
      mensaje: `¿Confirmas eliminar "${ev.tipo}" (${ev.minuto}')? El marcador y las tarjetas se recalcularán automáticamente.`,
      peligroso: true,
      textoOk: "Eliminar",
      onOk: () => {
        actualizarPartido(partido.id, (prev) => ({
          ...prev,
          eventos: prev.eventos.filter((x) => x.id !== ev.id),
        }));
        mostrarToast("Evento eliminado de la cronología.");
      },
    });
  };

  const pedirCerrarActa = () => {
    if (!esArbitroDesignado) return;
    setConfirmModal({
      titulo: "Registrar y Cerrar Acta Digital",
      mensaje:
        "Al cerrar el acta quedará bloqueada contra edición directa. Cualquier modificación posterior requerirá autorización auditada de un Coordinador.",
      detalles: [
        `Marcador oficial: ${local?.nombre} ${marcador.local} - ${marcador.visita} ${visita?.nombre}`,
        `Eventos en cronología: ${partido.eventos.length}`,
        `Validación planteles: Local (${partido.validacionLocal ? "Sí" : "Pendiente"}) · Visita (${partido.validacionVisita ? "Sí" : "Pendiente"})`,
      ],
      textoOk: "Emitir Acta Oficial",
      onOk: () => {
        actualizarPartido(partido.id, (prev) => ({
          ...prev,
          estado: "Finalizado",
          actaCerrada: true,
          fechaCierre: fechaAhoraTexto(),
          observacionesCierre:
            obsCierre.trim() || "Acta cerrada oficialmente por el árbitro designado.",
        }));
        setTab("acta");
        mostrarToast("Acta Digital emitida y bloqueada oficialmente.");
      },
    });
  };

  const registrarCorreccionAuditada = (e) => {
    e.preventDefault();
    if (!motivoCorr.trim() || !detalleCorr.trim()) {
      mostrarToast("Completa motivo y detalle para autorizar la corrección.", "warn");
      return;
    }
    setConfirmModal({
      titulo: "Autorizar Corrección Auditada",
      mensaje: "Se guardará una nueva versión trazable conservando intacto el historial previo.",
      detalles: [
        `Responsable: ${usuarioActivo.nombre} (Coordinador)`,
        `Motivo: ${motivoCorr.trim()}`,
      ],
      textoOk: "Registrar Versión",
      onOk: () => {
        actualizarPartido(partido.id, (prev) => ({
          ...prev,
          correcciones: [
            ...prev.correcciones,
            {
              version: prev.correcciones.length + 2,
              fecha: fechaAhoraTexto(),
              responsable: `${usuarioActivo.nombre} (Coordinador)`,
              motivo: motivoCorr.trim(),
              detalle: detalleCorr.trim(),
            },
          ],
        }));
        setMotivoCorr("");
        setDetalleCorr("");
        mostrarToast("Corrección auditada registrada.");
      },
    });
  };

  const descargarActaOficial = () => {
    try {
      const filas = partido.eventos
        .map((ev) => {
          const eq = EQUIPOS_120.find((x) => x.id === ev.equipoId)?.nombre || "-";
          const j1 = jugadores.find((x) => x.id === ev.jugadorId);
          const j2 = jugadores.find((x) => x.id === ev.jugadorEntraId);
          const jugTxt =
            ev.tipo === "Cambio"
              ? `Sale #${j1?.dorsal} ${j1?.nombre} → Entra #${j2?.dorsal} ${j2?.nombre}`
              : j1
              ? `#${j1.dorsal} ${j1.nombre}`
              : "-";
          return `<tr><td>${ev.minuto}'</td><td>${ev.tipo}</td><td>${eq}</td><td>${jugTxt}</td><td>${ev.observacion || "-"}</td></tr>`;
        })
        .join("");
      const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Acta Oficial #${partido.id}</title><style>body{font-family:Arial;max-width:780px;margin:28px auto;padding:0 16px;color:#111}h1{border-bottom:3px solid #84cc16;padding-bottom:6px}table{width:100%;border-collapse:collapse;font-size:13px;margin-top:12px}th,td{border:1px solid #cbd5e1;padding:7px;text-align:left}</style></head><body><h1>ACTA DIGITAL OFICIAL · FUTBOLERO (ACTAGOL)</h1><p><strong>Folio:</strong> ACTA-2026-00${partido.id} (v${partido.correcciones.length + 1}) | <strong>Cierre:</strong> ${partido.fechaCierre || "-"}<br><strong>Partido:</strong> ${local?.nombre} ${marcador.local} - ${marcador.visita} ${visita?.nombre} | <strong>Árbitro:</strong> ${arbitroPrincipal?.nombre} | <strong>Cancha:</strong> ${partido.cancha}</p><table><thead><tr><th>Min</th><th>Evento</th><th>Equipo</th><th>Jugador</th><th>Observación</th></tr></thead><tbody>${filas || "<tr><td colspan='5'>Sin eventos</td></tr>"}</tbody></table><p><strong>Observaciones:</strong> ${partido.observacionesCierre || "-"}</p></body></html>`;
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ActaOficial_${partido.id}_${local?.nombre}_vs_${visita?.nombre}.html`.replace(/\s+/g, "_");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      mostrarToast("Acta Oficial descargada.");
    } catch (err) {
      mostrarToast("No se pudo descargar el archivo en este navegador.", "warn");
    }
  };

  // --- Datos filtrados para Pestaña Admin (1.000 jugadores) ---
  const jugadoresAdminFiltrados = useMemo(() => {
    const q = adminBusqueda.trim().toLowerCase();
    return jugadores.filter((j) => {
      if (adminEquipoFiltro !== "todos" && j.equipoId !== Number(adminEquipoFiltro)) return false;
      if (
        q &&
        !j.nombre.toLowerCase().includes(q) &&
        !j.equipoNombre.toLowerCase().includes(q) &&
        String(j.id) !== q
      ) {
        return false;
      }
      return true;
    });
  }, [jugadores, adminBusqueda, adminEquipoFiltro]);

  const totalPagsAdmin = Math.max(1, Math.ceil(jugadoresAdminFiltrados.length / 15));
  const pagAdminSegura = Math.min(adminPagina, totalPagsAdmin);
  const jugadoresAdminPagina = jugadoresAdminFiltrados.slice(
    (pagAdminSegura - 1) * 15,
    pagAdminSegura * 15
  );

  const cerrarModal = () => {
    if (esModoStandalone) setAbiertoLocal(false);
    else if (onCerrar) onCerrar();
  };

  // Fondo simulado SOLO cuando se abre en modo Preview independiente (en tu app real NO aparece)
  if (!estaAbierto) {
    if (!esModoStandalone) return null;
    return (
      <div style={{ minHeight: "100vh", background: "#141414", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif" }}>
        <button
          type="button"
          onClick={() => setAbiertoLocal(true)}
          style={{ background: "#a3e635", color: "#000", border: "none", borderRadius: 999, padding: "12px 24px", fontWeight: 800, cursor: "pointer" }}
        >
          Abrir Control Arbitral (Vista Superpuesta)
        </button>
      </div>
    );
  }

  return (
    <>
      <style>{ESTILOS_OVERLAY}</style>

      {/* Fondo de referencia SOLO en Preview independiente para que veas el efecto difuminado */}
      {esModoStandalone && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            background: "#121212",
            padding: 28,
            color: "#a3e635",
            fontFamily: "Inter, sans-serif",
            overflow: "hidden",
          }}
        >
          <div style={{ borderBottom: "4px solid #a3e635", paddingBottom: 14, display: "flex", justifyContent: "space-between" }}>
            <strong style={{ fontSize: 24, fontStyle: "italic" }}>FUTB⚽LERO</strong>
            <span style={{ border: "2px solid #a3e635", borderRadius: 999, padding: "4px 16px", fontSize: 13 }}>INGRESAR</span>
          </div>
          <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "220px 1fr 240px", gap: 20 }}>
            <div style={{ border: "1px solid #333", borderRadius: 10, height: 340, background: "#090909", padding: 14 }}>CATEGORÍAS</div>
            <div style={{ border: "1.5px solid #a3e635", borderRadius: 10, height: 340, background: "#0e0e0e", padding: 18 }}>
              <div style={{ fontWeight: 800 }}>COLO-COLO · EN VIVO</div>
              <div style={{ marginTop: 24, border: "1px solid #a3e635", padding: 20, color: "#fff", textAlign: "center" }}>
                Colo-Colo &nbsp; 1 - 1 &nbsp; Universidad de Chile
              </div>
            </div>
            <div style={{ border: "1px solid #5b7d21", borderRadius: 10, height: 300, background: "#0b0b0b", padding: 14, color: "#fff" }}>Diciembre</div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* OVERLAY CON FONDO DIFUMINADO (CERRAR AL HACER CLIC AFUERA)          */}
      {/* =================================================================== */}
      <div
        className="ca-overlay"
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrarModal();
        }}
      >
        <div className="ca-modal" role="dialog" aria-modal="true" aria-label="Control Arbitral">
          {/* Header del modal */}
          <div className="ca-header">
            <div>
              <h2 className="ca-title">Control arbitral </h2>
              <p className="ca-subtitle">
                {partido.competicion} · {partido.cancha} · {partido.fechaISO} {partido.hora}
              </p>
            </div>
            <button type="button" onClick={cerrarModal} className="ca-close-btn ca-no-print" aria-label="Cerrar">
              ✕
            </button>
          </div>

          {/* Barra de prueba de roles (visible en modo standalone o cuando permitirCambioRolDemo es true) */}
          {mostrarSelectorRoles && (
            <div className="ca-role-strip ca-no-print">
              <span style={{ color: "#a1a1aa" }}>
                Probar rol en vivo: <strong style={{ color: "#a3e635" }}>{usuarioActivo?.rolLabel || "Visitante"}</strong>
              </span>
              <div className="ca-role-pills">
                {[
                  { label: "Árbitro ()", val: CUENTAS_PRUEBA_HITO3.arbitro },
                  { label: "Coordinador", val: CUENTAS_PRUEBA_HITO3.coordinador },
                  { label: "Admin", val: CUENTAS_PRUEBA_HITO3.admin },
                ].map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => setUsuarioDemo(r.val)}
                    className={`ca-pill ${usuarioActivo?.rol === r.val.rol ? "active" : ""}`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Selector rápido de partido vinculado a árbitros y planteles */}
          <div style={{ marginTop: 12 }} className="ca-no-print">
            <select
              className="ca-select"
              value={partido.id}
              onChange={(e) => setPartidoId(Number(e.target.value))}
            >
              {partidos.map((p) => {
                const l = EQUIPOS_120.find((x) => x.id === p.equipoLocalId)?.nombre;
                const v = EQUIPOS_120.find((x) => x.id === p.equipoVisitaId)?.nombre;
                const a = ARBITROS_60.find((x) => x.id === p.arbitroId)?.nombre;
                return (
                  <option key={p.id} value={p.id}>
                    {p.fechaISO} · {l} vs {v} ({p.estado}) — Árb: {a}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Aviso de control de permisos por rol/designación */}
          {!esArbitroDesignado && tab !== "admin" && (
            <div className="ca-banner-lock ca-no-print">
              🔒{" "}
              {!usuarioActivo
                ? `Solo lectura. Inicia sesión como ${arbitroPrincipal?.nombre} para operar este partido.`
                : usuarioActivo.rol === "arbitro"
                ? `Bloqueado por designación: este partido está asignado a ${arbitroPrincipal?.nombre}, no a ${usuarioActivo.nombre}.`
                : esCoordinador
                ? "Modo Coordinador: puedes revisar planteles y autorizar correcciones auditadas en actas cerradas."
                : `Modo Administrador: el control en cancha es exclusivo del árbitro designado (${arbitroPrincipal?.nombre}). Usa la pestaña "Admin (1.000 Jug.)" para gestionar la base.`}
            </div>
          )}

          {/* Pestañas dentro del mismo overlay (nunca abre otra página) */}
          <div className="ca-tabs ca-no-print">
            <button type="button" onClick={() => setTab("control")} className={`ca-tab ${tab === "control" ? "active" : ""}`}>
              Control en Vivo
            </button>
            <button type="button" onClick={() => setTab("planteles")} className={`ca-tab ${tab === "planteles" ? "active" : ""}`}>
              Planteles ({plantelLocal.length + plantelVisita.length})
            </button>
            <button type="button" onClick={() => setTab("acta")} className={`ca-tab ${tab === "acta" ? "active" : ""}`}>
              Acta Digital {partido.actaCerrada ? "(Cerrada)" : ""}
            </button>
            {(esAdmin || mostrarSelectorRoles) && (
              <button type="button" onClick={() => setTab("admin")} className={`ca-tab ${tab === "admin" ? "active" : ""}`}>
                Admin · BD (1.000 Jug.)
              </button>
            )}
          </div>

          {/* =============================================================== */}
          {/* PESTAÑA 1: CONTROL EN VIVO (TU DISEÑO EXACTO + REGLAS HITO 3)   */}
          {/* =============================================================== */}
          {tab === "control" && (
            <div>
              {/* Rectángulo marcador */}
              <div className="ca-scoreboard">
                <div className="ca-score-grid">
                  <div className="ca-team-side local">
                    <span className="ca-team-name">{local?.nombre}</span>
                    <span className="ca-score-num">{marcador.local}</span>
                  </div>
                  <div className="ca-clock-col">
                    <span className="ca-clock">{formatearReloj(partido.segundosTranscurridos || 0)}</span>
                    <span className="ca-status-badge">{partido.estado}</span>
                  </div>
                  <div className="ca-team-side visita">
                    <span className="ca-score-num">{marcador.visita}</span>
                    <span className="ca-team-name">{visita?.nombre}</span>
                  </div>
                </div>
                <div className="ca-meta-line">
                  Árbitro designado: <strong style={{ color: "#fff" }}>{arbitroPrincipal?.nombre}</strong> · Marcador calculado automáticamente desde goles válidos
                </div>
              </div>

              {/* Botones de flujo real (sin Reiniciar Datos) */}
              <div className="ca-btn-row ca-no-print">
                {partido.estado === "No iniciado" && (
                  <>
                    <button type="button" disabled={!esArbitroDesignado} onClick={() => cambiarPeriodo("1° Tiempo")} className="ca-btn-lime">
                      Iniciar Partido (1° Tiempo)
                    </button>
                    <button type="button" onClick={() => setTab("planteles")} className="ca-btn-ghost">
                      Validar Planteles ({partido.validacionLocal && partido.validacionVisita ? "✓ Listos" : "Pendiente"})
                    </button>
                  </>
                )}
                {partido.estado === "1° Tiempo" && (
                  <>
                    <button type="button" disabled={!esArbitroDesignado} onClick={() => cambiarPeriodo("Entretiempo")} className="ca-btn-lime">
                      Ir a Entretiempo
                    </button>
                    <button type="button" disabled={!esArbitroDesignado} onClick={pedirCerrarActa} className="ca-btn-red">
                      Finalizar Partido
                    </button>
                  </>
                )}
                {partido.estado === "Entretiempo" && (
                  <>
                    <button type="button" disabled={!esArbitroDesignado} onClick={() => cambiarPeriodo("2° Tiempo")} className="ca-btn-lime">
                      Iniciar 2° Tiempo
                    </button>
                    <button type="button" disabled={!esArbitroDesignado} onClick={pedirCerrarActa} className="ca-btn-red">
                      Finalizar Partido
                    </button>
                  </>
                )}
                {partido.estado === "2° Tiempo" && (
                  <>
                    <button type="button" onClick={() => setTab("planteles")} className="ca-btn-lime">
                      Revisar Planteles
                    </button>
                    <button type="button" disabled={!esArbitroDesignado} onClick={pedirCerrarActa} className="ca-btn-red">
                      Finalizar Partido
                    </button>
                  </>
                )}
                {partido.estado === "Finalizado" && (
                  <>
                    <button type="button" disabled className="ca-btn-lime">
                      Partido Finalizado
                    </button>
                    <button type="button" onClick={() => setTab("acta")} className="ca-btn-ghost">
                      Ver / Descargar Acta Oficial
                    </button>
                  </>
                )}
              </div>

              {/* Formulario Registrar Evento en Cronología */}
              <form onSubmit={registrarEvento} className="ca-box ca-no-print">
                <div className="ca-box-title">
                  <span>Registrar Evento en Cronología</span>
                  <span style={{ fontSize: 11, color: "#a1a1aa", fontWeight: 500 }}>
                    Habilitados en cancha: {jugadoresHabilitadosDisponibles.length}
                  </span>
                </div>

                <div className="ca-grid-4">
                  <select className="ca-select" disabled={!puedeRegistrar} value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
                    <option value="1° Tiempo">1° Tiempo</option>
                    <option value="2° Tiempo">2° Tiempo</option>
                  </select>

                  <select
                    className="ca-select"
                    disabled={!puedeRegistrar}
                    value={equipoEventoId}
                    onChange={(e) => {
                      setEquipoEventoId(Number(e.target.value));
                      setJugadorId("");
                      setJugadorEntraId("");
                    }}
                  >
                    <option value={partido.equipoLocalId}>{local?.nombre}</option>
                    <option value={partido.equipoVisitaId}>{visita?.nombre}</option>
                  </select>

                  <select
                    className="ca-select"
                    disabled={!puedeRegistrar}
                    value={tipoEvento}
                    onChange={(e) => {
                      setTipoEvento(e.target.value);
                      setJugadorEntraId("");
                    }}
                  >
                    <option value="Gol">Gol</option>
                    <option value="Tarjeta Amarilla">Tarjeta Amarilla</option>
                    <option value="Tarjeta Roja">Tarjeta Roja</option>
                    <option value="Cambio">Cambio</option>
                    <option value="Falta">Falta</option>
                    <option value="Incidencia">Incidencia</option>
                  </select>

                  <input
                    type="number"
                    min={1}
                    max={125}
                    className="ca-input"
                    disabled={!puedeRegistrar}
                    value={minuto}
                    onChange={(e) => setMinuto(e.target.value)}
                    placeholder="Min"
                  />
                </div>

                <div className={tipoEvento === "Cambio" ? "ca-grid-2" : ""} style={{ marginTop: 9 }}>
                  <select
                    className="ca-select"
                    disabled={!puedeRegistrar}
                    value={jugadorId}
                    onChange={(e) => setJugadorId(e.target.value)}
                  >
                    <option value="">
                      {tipoEvento === "Cambio"
                        ? "Jugador que SALE (habilitado)..."
                        : "Jugador autor / involucrado (solo habilitados)..."}
                    </option>
                    {jugadoresHabilitadosDisponibles.map((j) => (
                      <option key={j.id} value={j.id}>
                        #{j.dorsal} {j.nombre} ({j.posicion}) {j.esCapitan ? "(C) " : ""}
                        {j.esTitular ? "[Tit]" : "[Sup]"}
                        {(amarillas[j.id] || 0) === 1 ? " 🟨(1A)" : ""}
                      </option>
                    ))}
                  </select>

                  {tipoEvento === "Cambio" && (
                    <select
                      className="ca-select"
                      disabled={!puedeRegistrar}
                      value={jugadorEntraId}
                      onChange={(e) => setJugadorEntraId(e.target.value)}
                    >
                      <option value="">Jugador que ENTRA (mismo equipo)...</option>
                      {jugadoresHabilitadosDisponibles
                        .filter((j) => String(j.id) !== String(jugadorId))
                        .map((j) => (
                          <option key={j.id} value={j.id}>
                            #{j.dorsal} {j.nombre} ({j.posicion})
                          </option>
                        ))}
                    </select>
                  )}
                </div>

                <input
                  type="text"
                  className="ca-input"
                  style={{ marginTop: 9 }}
                  disabled={!puedeRegistrar}
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                  placeholder="Observación arbitral (opcional)"
                />

                {errorForm && <div className="ca-err">⚠ {errorForm}</div>}

                <button type="submit" disabled={!puedeRegistrar} className="ca-btn-lime" style={{ marginTop: 10 }}>
                  Registrar Evento
                </button>
              </form>

              {/* Cronología Oficial de Eventos */}
              <div className="ca-box">
                <div className="ca-box-title">
                  <span>Cronología Oficial de Eventos ({partido.eventos.length})</span>
                </div>

                {partido.eventos.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "18px 0", fontSize: 12, color: "#a1a1aa" }}>
                    No hay eventos registrados en este partido.
                  </div>
                ) : (
                  partido.eventos.map((ev) => {
                    const eq = EQUIPOS_120.find((x) => x.id === ev.equipoId);
                    const j1 = jugadores.find((x) => x.id === ev.jugadorId);
                    const j2 = jugadores.find((x) => x.id === ev.jugadorEntraId);
                    return (
                      <div key={ev.id} className="ca-event-item">
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span className="ca-min-tag">{ev.minuto}'</span>
                          <div>
                            <div style={{ fontWeight: 700, color: "#fff" }}>
                              {ev.tipo}{" "}
                              {ev.expulsadoPorDobleAmarilla && (
                                <span style={{ color: "#fca5a5", fontSize: 11 }}>· 2ª Amarilla → EXPULSADO</span>
                              )}
                              <span style={{ color: "#a1a1aa", fontWeight: 400 }}> · {eq?.nombre}</span>
                            </div>
                            <div style={{ fontSize: 11.5, color: "#d4d4d8", marginTop: 2 }}>
                              {ev.tipo === "Cambio"
                                ? `Sale #${j1?.dorsal} ${j1?.nombre} → Entra #${j2?.dorsal} ${j2?.nombre}`
                                : j1
                                ? `#${j1.dorsal} ${j1.nombre}`
                                : "General"}
                              {ev.observacion ? ` — ${ev.observacion}` : ""}
                            </div>
                          </div>
                        </div>
                        {esArbitroDesignado && !partido.actaCerrada && (
                          <button
                            type="button"
                            onClick={() => pedirEliminarEvento(ev)}
                            style={{ background: "transparent", border: "none", color: "#f87171", cursor: "pointer", fontWeight: 800, padding: "4px 8px" }}
                            title="Eliminar evento"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    );
                  })
                )}

                {esArbitroDesignado && !partido.actaCerrada && (
                  <textarea
                    rows={2}
                    className="ca-textarea ca-no-print"
                    style={{ marginTop: 12 }}
                    value={obsCierre}
                    onChange={(e) => setObsCierre(e.target.value)}
                    placeholder="Observaciones previas al cierre del acta..."
                  />
                )}
              </div>

              {/* Botón inferior Registrar Acta Digital */}
              <div style={{ marginTop: 14 }} className="ca-no-print">
                {!partido.actaCerrada ? (
                  <button type="button" disabled={!esArbitroDesignado} onClick={pedirCerrarActa} className="ca-btn-lime">
                    Registrar Acta Digital
                  </button>
                ) : (
                  <button type="button" onClick={() => setTab("acta")} className="ca-btn-ghost">
                    🔒 Acta Oficial Cerrada · Abrir para Descargar o Auditar
                  </button>
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* PESTAÑA 2: PLANTELES (TITULARES, SUPLENTES, DORSALES, CAPITÁN)  */}
          {/* =============================================================== */}
          {tab === "planteles" && (
            <div className="ca-grid-2" style={{ marginTop: 14 }}>
              {[
                { titulo: local?.nombre, rol: "Local", checkKey: "validacionLocal", lista: plantelLocal },
                { titulo: visita?.nombre, rol: "Visita", checkKey: "validacionVisita", lista: plantelVisita },
              ].map((bloque) => (
                <div key={bloque.rol} className="ca-box" style={{ marginTop: 0 }}>
                  <div className="ca-box-title">
                    <span>
                      {bloque.titulo} <small style={{ color: "#a1a1aa" }}>({bloque.rol})</small>
                    </span>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "#a3e635", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(partido[bloque.checkKey])}
                        disabled={!esArbitroDesignado || partido.actaCerrada}
                        onChange={(e) =>
                          actualizarPartido(partido.id, (prev) => ({
                            ...prev,
                            [bloque.checkKey]: e.target.checked,
                          }))
                        }
                      />
                      Validado
                    </label>
                  </div>
                  <div className="ca-roster-list">
                    {bloque.lista.map((j) => {
                      const am = amarillas[j.id] || 0;
                      const exp = expulsados.has(j.id);
                      return (
                        <div key={j.id} className={`ca-player-row ${!j.habilitado ? "blocked" : ""}`}>
                          <div>
                            <strong style={{ color: "#a3e635", marginRight: 6 }}>#{j.dorsal}</strong>
                            <strong style={{ color: "#fff" }}>{j.nombre}</strong>
                            {j.esCapitan && <span style={{ color: "#fcd34d", marginLeft: 5, fontSize: 10 }}>(C)</span>}
                            {am > 0 && <span style={{ marginLeft: 5 }}>{"🟨".repeat(am)}</span>}
                            {exp && <span style={{ color: "#f87171", marginLeft: 5, fontSize: 10, fontWeight: 800 }}>EXP</span>}
                            <div style={{ fontSize: 10.5, color: "#a1a1aa" }}>
                              {j.posicion} · {j.esTitular ? "Titular" : "Suplente"} · ID #{j.id}
                            </div>
                          </div>
                          <span className={j.habilitado ? "ca-badge-ok" : "ca-badge-no"}>
                            {j.habilitado ? "Habilitado" : "Inhabilitado"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* =============================================================== */}
          {/* PESTAÑA 3: ACTA DIGITAL DESCARGABLE + AUDITORÍA COORDINADOR     */}
          {/* =============================================================== */}
          {tab === "acta" && (
            <div>
              <div className="ca-box">
                <div className="ca-box-title">
                  <span>
                    FOLIO ACTA-2026-00{partido.id} · v{partido.correcciones.length + 1}
                  </span>
                  <div className="ca-no-print" style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      disabled={!partido.actaCerrada}
                      onClick={descargarActaOficial}
                      className="ca-pill active"
                      style={{ opacity: partido.actaCerrada ? 1 : 0.4 }}
                    >
                      ⬇ Descargar Acta
                    </button>
                    <button
                      type="button"
                      disabled={!partido.actaCerrada}
                      onClick={() => window.print()}
                      className="ca-pill"
                      style={{ opacity: partido.actaCerrada ? 1 : 0.4 }}
                    >
                      🖨️ PDF
                    </button>
                  </div>
                </div>

                <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>
                  {local?.nombre} {marcador.local} - {marcador.visita} {visita?.nombre}
                </div>
                <div style={{ fontSize: 11.5, color: "#a1a1aa", marginTop: 4 }}>
                  {partido.actaCerrada
                    ? `Cerrada y bloqueada el ${partido.fechaCierre}`
                    : "Borrador abierto (aún pendiente de cierre arbitral)"}{" "}
                  · Árbitro: {arbitroPrincipal?.nombre}
                </div>

                <div className="ca-table-wrap">
                  <table className="ca-table">
                    <thead>
                      <tr>
                        <th>Min</th>
                        <th>Evento</th>
                        <th>Equipo</th>
                        <th>Jugador</th>
                        <th>Observación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partido.eventos.length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ textAlign: "center", color: "#71717a" }}>
                            Sin eventos registrados.
                          </td>
                        </tr>
                      ) : (
                        partido.eventos.map((ev) => {
                          const j1 = jugadores.find((x) => x.id === ev.jugadorId);
                          const j2 = jugadores.find((x) => x.id === ev.jugadorEntraId);
                          return (
                            <tr key={ev.id}>
                              <td style={{ color: "#a3e635", fontWeight: 800 }}>{ev.minuto}'</td>
                              <td>{ev.tipo}</td>
                              <td>{EQUIPOS_120.find((x) => x.id === ev.equipoId)?.nombre}</td>
                              <td>
                                {ev.tipo === "Cambio"
                                  ? `#${j1?.dorsal} ${j1?.nombre} → #${j2?.dorsal} ${j2?.nombre}`
                                  : j1
                                  ? `#${j1.dorsal} ${j1.nombre}`
                                  : "-"}
                              </td>
                              <td style={{ color: "#a1a1aa" }}>{ev.observacion || "-"}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Auditoría de correcciones */}
              <div className="ca-box ca-no-print">
                <div className="ca-box-title">
                  <span>Historial de Correcciones Auditadas ({partido.correcciones.length})</span>
                </div>
                {partido.correcciones.length === 0 ? (
                  <div style={{ fontSize: 12, color: "#71717a" }}>
                    Sin correcciones posteriores al cierre (Versión original v1).
                  </div>
                ) : (
                  partido.correcciones.map((c) => (
                    <div key={c.version} className="ca-event-item" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                      <div style={{ width: "100%", display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                        <strong style={{ color: "#a3e635" }}>Versión v{c.version} · Auditada</strong>
                        <span style={{ color: "#a1a1aa" }}>{c.fecha} · {c.responsable}</span>
                      </div>
                      <div style={{ fontWeight: 700, color: "#fff" }}>{c.motivo}</div>
                      <div style={{ color: "#d4d4d8" }}>{c.detalle}</div>
                    </div>
                  ))
                )}

                {esCoordinador && partido.actaCerrada ? (
                  <form onSubmit={registrarCorreccionAuditada} style={{ marginTop: 12, borderTop: "1px solid #2b2b2b", paddingTop: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", marginBottom: 8 }}>
                      Autorizar corrección justificada (Coordinador)
                    </div>
                    <div className="ca-grid-2">
                      <input className="ca-input" value={motivoCorr} onChange={(e) => setMotivoCorr(e.target.value)} placeholder="Motivo de la corrección" />
                      <input className="ca-input" value={detalleCorr} onChange={(e) => setDetalleCorr(e.target.value)} placeholder="Detalle autorizado" />
                    </div>
                    <button type="submit" className="ca-btn-lime" style={{ marginTop: 10 }}>
                      Registrar Versión Auditada
                    </button>
                  </form>
                ) : (
                  <div style={{ marginTop: 10, fontSize: 11.5, color: "#a1a1aa" }}>
                    🔒{" "}
                    {partido.actaCerrada
                      ? "Solo un Coordinador puede registrar correcciones auditadas sobre un acta cerrada."
                      : "Las correcciones auditadas se habilitan una vez cerrada el acta."}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* PESTAÑA 4: ADMIN · 1.000 JUGADORES Y 60 ÁRBITROS (SIN OTRA PÁG) */}
          {/* =============================================================== */}
          {tab === "admin" && (
            <div className="ca-box ca-no-print">
              <div className="ca-box-title">
                <span>Base ActaGol · 8 Comp · 60 Árb · 120 Eq · 1.000 Jugadores</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button type="button" onClick={() => { setAdminSubTab("jugadores"); setAdminPagina(1); }} className={`ca-pill ${adminSubTab === "jugadores" ? "active" : ""}`}>
                    Jugadores ({jugadores.length})
                  </button>
                  <button type="button" onClick={() => setAdminSubTab("arbitros")} className={`ca-pill ${adminSubTab === "arbitros" ? "active" : ""}`}>
                    Árbitros ({ARBITROS_60.length})
                  </button>
                </div>
              </div>

              <div className="ca-grid-2" style={{ marginBottom: 10 }}>
                <input
                  className="ca-input"
                  value={adminBusqueda}
                  onChange={(e) => { setAdminBusqueda(e.target.value); setAdminPagina(1); }}
                  placeholder={adminSubTab === "jugadores" ? "Buscar entre los 1.000 jugadores..." : "Buscar entre los 60 árbitros..."}
                />
                {adminSubTab === "jugadores" && (
                  <select
                    className="ca-select"
                    value={adminEquipoFiltro}
                    onChange={(e) => { setAdminEquipoFiltro(e.target.value); setAdminPagina(1); }}
                  >
                    <option value="todos">Todos los equipos (120)</option>
                    {EQUIPOS_120.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        #{eq.id} {eq.nombre}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {adminSubTab === "jugadores" ? (
                <>
                  <div style={{ fontSize: 11, color: "#a1a1aa" }}>
                    Mostrando página {pagAdminSegura} de {totalPagsAdmin} ({jugadoresAdminFiltrados.length} resultados) · Haz clic en el estado para habilitar/inhabilitar.
                  </div>
                  <div className="ca-table-wrap">
                    <table className="ca-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Jugador</th>
                          <th>Dorsal</th>
                          <th>Posición</th>
                          <th>Equipo</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {jugadoresAdminPagina.map((j) => (
                          <tr key={j.id}>
                            <td style={{ color: "#71717a" }}>#{j.id}</td>
                            <td style={{ fontWeight: 700 }}>{j.nombre}</td>
                            <td style={{ color: "#a3e635", fontWeight: 700 }}>#{j.dorsal}</td>
                            <td>{j.posicion}</td>
                            <td>{j.equipoNombre}</td>
                            <td>
                              <button
                                type="button"
                                onClick={() => {
                                  setJugadores((prev) =>
                                    prev.map((x) => (x.id === j.id ? { ...x, habilitado: !x.habilitado } : x))
                                  );
                                  mostrarToast(`${j.nombre}: estado actualizado.`);
                                }}
                                className={j.habilitado ? "ca-badge-ok" : "ca-badge-no"}
                                style={{ border: "none", cursor: "pointer" }}
                              >
                                {j.habilitado ? "Habilitado" : "Inhabilitado"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <button type="button" disabled={pagAdminSegura <= 1} onClick={() => setAdminPagina((p) => p - 1)} className="ca-pill">
                      ← Anterior
                    </button>
                    <span style={{ fontSize: 11, color: "#a1a1aa" }}>
                      {pagAdminSegura} / {totalPagsAdmin}
                    </span>
                    <button type="button" disabled={pagAdminSegura >= totalPagsAdmin} onClick={() => setAdminPagina((p) => p + 1)} className="ca-pill">
                      Siguiente →
                    </button>
                  </div>
                </>
              ) : (
                <div className="ca-table-wrap" style={{ maxHeight: 320, overflowY: "auto" }}>
                  <table className="ca-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Árbitro</th>
                        <th>Categoría</th>
                        <th>Dirigidos</th>
                        <th>Asignar al partido activo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ARBITROS_60.filter((a) =>
                        !adminBusqueda.trim() ||
                        a.nombre.toLowerCase().includes(adminBusqueda.trim().toLowerCase())
                      ).map((a) => (
                        <tr key={a.id}>
                          <td style={{ color: "#71717a" }}>#{a.id}</td>
                          <td style={{ fontWeight: 700 }}>{a.nombre}</td>
                          <td><span className="ca-badge-ok">{a.categoria}</span></td>
                          <td>{a.partidosDirigidos}</td>
                          <td>
                            <button
                              type="button"
                              onClick={() => {
                                actualizarPartido(partido.id, (prev) => ({ ...prev, arbitroId: a.id }));
                                mostrarToast(`Árbitro ${a.nombre} asignado al partido #${partido.id}.`);
                              }}
                              className={`ca-pill ${partido.arbitroId === a.id ? "active" : ""}`}
                            >
                              {partido.arbitroId === a.id ? "✓ Asignado" : "Asignar"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Confirmación personalizado (sin window.confirm) */}
      {confirmModal && (
        <div className="ca-confirm-backdrop ca-no-print">
          <div className="ca-confirm-card">
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#a3e635" }}>{confirmModal.titulo}</h3>
            <p style={{ marginTop: 8, fontSize: 12.5, color: "#d4d4d8", lineHeight: 1.5 }}>{confirmModal.mensaje}</p>
            {confirmModal.detalles && (
              <div style={{ marginTop: 10, background: "#090909", border: "1px solid #333", borderRadius: 9, padding: 10, fontSize: 11.5, color: "#d4d4d8" }}>
                {confirmModal.detalles.map((d, i) => (
                  <div key={i}>• {d}</div>
                ))}
              </div>
            )}
            <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" onClick={() => setConfirmModal(null)} className="ca-pill">
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmModal.onOk;
                  setConfirmModal(null);
                  if (fn) fn();
                }}
                className={confirmModal.peligroso ? "ca-btn-red" : "ca-btn-lime"}
                style={{ width: "auto", padding: "8px 16px" }}
              >
                {confirmModal.textoOk || "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notificación Toast (sin window.alert) */}
      {toast && (
        <div className={`ca-toast ca-no-print ${toast.tipo === "warn" ? "warn" : ""}`}>
          {toast.tipo === "warn" ? "⚠ " : "✓ "}
          {toast.texto}
        </div>
      )}
    </>
  );
}