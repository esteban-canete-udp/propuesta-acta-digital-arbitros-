import React, { useState, useEffect, useMemo } from "react";
import {
  COMPETICIONES_8,
  ARBITROS_60,
  EQUIPOS_120,
  JUGADORES_1000,
  CUENTAS_PRUEBA_HITO3,
  normalizarPartidosParaHito3,
} from "./ControlArbitralOverlay.jsx";

const STORAGE_KEY_PARTIDOS = "futbolero_actagol_hito3_partidos_v3";
const STORAGE_KEY_JUGADORES = "futbolero_actagol_hito3_jugadores_v3";

function calcularMarcadorDesdeGoles(partido) {
  let local = 0;
  let visita = 0;
  for (const ev of partido?.eventos || []) {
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

function fechaAhoraTexto() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}/${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

const ESTILOS_COORDINADOR = `
  .co-overlay {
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
  .co-overlay *, .co-overlay *::before, .co-overlay *::after { box-sizing: border-box; }
  .co-modal {
    width: 100%;
    max-width: 860px;
    margin: auto;
    background: #141414;
    border: 1.5px solid #a3e635;
    border-radius: 16px;
    padding: 20px 22px;
    box-shadow: 0 0 34px rgba(163, 230, 53, 0.24), 0 24px 60px rgba(0, 0, 0, 0.85);
    position: relative;
  }
  .co-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid rgba(163, 230, 53, 0.65);
  }
  .co-title { margin: 0; font-size: 18px; font-weight: 800; color: #a3e635; }
  .co-subtitle { margin: 3px 0 0; font-size: 11px; color: #a1a1aa; }
  .co-close-btn {
    background: transparent;
    border: 1px solid #333;
    color: #a3e635;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    font-size: 16px;
    font-weight: 800;
    cursor: pointer;
  }
  .co-close-btn:hover { background: #a3e635; color: #000; }
  .co-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
  .co-tab {
    border: 1px solid #2e2e2e;
    background: #1c1c1c;
    color: #d4d4d8;
    border-radius: 9px;
    padding: 8px 13px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .co-tab:hover { border-color: #a3e635; color: #fff; }
  .co-tab.active { background: #a3e635; color: #000; border-color: #a3e635; }
  .co-pill {
    border: 1px solid #333;
    background: #171717;
    color: #d4d4d8;
    border-radius: 8px;
    padding: 4px 10px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
  }
  .co-pill:hover:not(:disabled) { border-color: #a3e635; color: #fff; }
  .co-pill.active { background: #a3e635; color: #000; border-color: #a3e635; }
  .co-pill:disabled { opacity: 0.4; cursor: not-allowed; }
  .co-select, .co-input {
    width: 100%;
    background: #080808;
    border: 1px solid #333;
    color: #fff;
    border-radius: 9px;
    padding: 9px 11px;
    font-size: 12.5px;
    outline: none;
  }
  .co-select:focus, .co-input:focus { border-color: #a3e635; }
  .co-select:disabled, .co-input:disabled { opacity: 0.45; cursor: not-allowed; }
  .co-label { display: block; font-size: 11px; color: #a1a1aa; margin-bottom: 4px; }
  .co-box {
    margin-top: 14px;
    background: #1b1b1b;
    border: 1px solid #2b2b2b;
    border-radius: 12px;
    padding: 14px;
  }
  .co-box-title {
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
  .co-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .co-grid-3 { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 10px; }
  .co-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .co-btn-lime {
    width: 100%;
    background: #a3e635;
    color: #000;
    border: none;
    border-radius: 9px;
    padding: 11px 14px;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
  }
  .co-btn-lime:hover:not(:disabled) { background: #bef264; }
  .co-btn-lime:disabled { opacity: 0.4; cursor: not-allowed; }
  .co-btn-red {
    width: 100%;
    background: #dc2626;
    color: #fff;
    border: none;
    border-radius: 9px;
    padding: 11px 14px;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
  }
  .co-table-wrap { overflow-x: auto; margin-top: 10px; }
  .co-table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
  .co-table th {
    color: #a3e635;
    font-size: 10.5px;
    text-transform: uppercase;
    padding: 8px 6px;
    border-bottom: 1px solid #333;
  }
  .co-table td { padding: 8px 6px; border-bottom: 1px solid #222; color: #e4e4e7; }
  .co-badge-ok {
    background: #263510;
    color: #a3e635;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
    display: inline-block;
  }
  .co-badge-no {
    background: rgba(239, 68, 68, 0.2);
    color: #fca5a5;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
    display: inline-block;
  }
  .co-roster-list {
    max-height: 290px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-right: 4px;
  }
  .co-player-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #0a0a0a;
    border: 1px solid #262626;
    border-radius: 8px;
    padding: 7px 10px;
    font-size: 12px;
  }
  .co-player-row.blocked {
    border-color: rgba(239, 68, 68, 0.45);
    background: rgba(127, 29, 29, 0.18);
  }
  .co-event-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    background: #0a0a0a;
    border: 1px solid #262626;
    border-radius: 9px;
    padding: 9px 11px;
    margin-top: 8px;
    font-size: 12px;
  }
  .co-stat-card {
    background: #0a0a0a;
    border: 1px solid #262626;
    border-radius: 10px;
    padding: 11px 12px;
  }
  .co-confirm-backdrop {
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
  .co-confirm-card {
    width: 100%;
    max-width: 430px;
    background: #1c1c1c;
    border: 1.5px solid #a3e635;
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 0 28px rgba(163, 230, 53, 0.25);
  }
  .co-toast {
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
  .co-toast.warn { background: #231908; border-color: #f59e0b; color: #fde68a; }
  @media (max-width: 640px) {
    .co-grid-4, .co-grid-3, .co-grid-2 { grid-template-columns: 1fr; }
    .co-modal { padding: 15px; }
  }
  @media print {
    .co-no-print { display: none !important; }
    .co-overlay { position: static; background: #fff; backdrop-filter: none; padding: 0; }
    .co-modal { border: none; box-shadow: none; background: #fff; color: #111; max-width: 100%; }
  }
`;

export default function CoordinadorOverlay({
  abierto,
  onCerrar,
  usuario = null,
  partidosExternos = null,
  partidoInicialId = null,
  onSincronizarPartido = null,
}) {
  const esModoStandalone = abierto === undefined;
  const [abiertoLocal, setAbiertoLocal] = useState(true);
  const estaAbierto = esModoStandalone ? abiertoLocal : Boolean(abierto);

  const usuarioActivo = usuario || CUENTAS_PRUEBA_HITO3.coordinador;
  const puedeCoordinar =
    usuarioActivo?.rol === "coordinador" || usuarioActivo?.rol === "administrador";

  const leerPartidosStorage = () => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY_PARTIDOS);
      if (guardado) {
        const data = JSON.parse(guardado);
        if (Array.isArray(data) && data.length > 0) return data;
      }
    } catch (e) {
      // Fallback
    }
    return normalizarPartidosParaHito3(partidosExternos);
  };

  const [partidos, setPartidos] = useState(leerPartidosStorage);

  const [jugadores] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY_JUGADORES);
      if (guardado) {
        const data = JSON.parse(guardado);
        const valido =
          Array.isArray(data) &&
          data.length === 1000 &&
          data.every((j) => j.nombre === `Jugador ${j.id}`);
        if (valido) return data;
      }
    } catch (e) {
      // Fallback
    }
    return JUGADORES_1000;
  });

  const [tab, setTab] = useState("designaciones");
  const [partidoId, setPartidoId] = useState(partidoInicialId || partidos[0]?.id || 1);
  const [filtroEstado, setFiltroEstado] = useState("todos");

  // Formulario programar partido
  const [progCompeticion, setProgCompeticion] = useState(COMPETICIONES_8[0]);
  const [progFecha, setProgFecha] = useState("2026-12-10");
  const [progHora, setProgHora] = useState("18:00");
  const [progCancha, setProgCancha] = useState("Estadio Nacional");
  const [progLocalId, setProgLocalId] = useState(1);
  const [progVisitaId, setProgVisitaId] = useState(2);
  const [progArbitroId, setProgArbitroId] = useState(1);
  const [progAsistente1Id, setProgAsistente1Id] = useState(2);
  const [progAsistente2Id, setProgAsistente2Id] = useState(3);

  // Correcciones auditadas
  const [motivoCorr, setMotivoCorr] = useState("");
  const [detalleCorr, setDetalleCorr] = useState("");

  const [confirmModal, setConfirmModal] = useState(null);
  const [toast, setToast] = useState(null);

  const mostrarToast = (texto, tipo = "ok") => setToast({ texto, tipo, id: Date.now() });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Sincroniza cambios hechos por el Árbitro al abrir el panel
  useEffect(() => {
    if (estaAbierto) {
      setPartidos(leerPartidosStorage());
      if (partidoInicialId) setPartidoId(partidoInicialId);
    }
  }, [estaAbierto, partidoInicialId]);

  // Guarda en el mismo localStorage compartido con ControlArbitralOverlay
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PARTIDOS, JSON.stringify(partidos));
    } catch (e) {
      // Ignora error de cuota
    }
  }, [partidos]);

  // Cerrar con ESC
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

  const partido = partidos.find((p) => p.id === partidoId) || partidos[0];
  const local = EQUIPOS_120.find((e) => e.id === partido?.equipoLocalId);
  const visita = EQUIPOS_120.find((e) => e.id === partido?.equipoVisitaId);
  const arbitroPrincipal = ARBITROS_60.find((a) => a.id === partido?.arbitroId);

  const marcador = useMemo(
    () => (partido ? calcularMarcadorDesdeGoles(partido) : { local: 0, visita: 0 }),
    [partido]
  );
  const { amarillas, expulsados } = useMemo(
    () => calcularEstadosDisciplinarios(partido?.eventos || []),
    [partido?.eventos]
  );

  const plantelLocal = useMemo(
    () => jugadores.filter((j) => j.equipoId === partido?.equipoLocalId),
    [jugadores, partido?.equipoLocalId]
  );
  const plantelVisita = useMemo(
    () => jugadores.filter((j) => j.equipoId === partido?.equipoVisitaId),
    [jugadores, partido?.equipoVisitaId]
  );

  const actualizarPartido = (id, fn) => {
    setPartidos((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const actualizado = fn(p);
        if (typeof onSincronizarPartido === "function") {
          try {
            onSincronizarPartido(actualizado);
          } catch (e) {
            // Backend offline
          }
        }
        return actualizado;
      })
    );
  };

  const programarNuevoPartido = (e) => {
    e.preventDefault();
    if (!puedeCoordinar) return;
    if (Number(progLocalId) === Number(progVisitaId)) {
      mostrarToast("El equipo local y visitante deben ser distintos.", "warn");
      return;
    }
    if (!progCancha.trim() || !progFecha || !progHora) {
      mostrarToast("Completa fecha, hora y cancha del encuentro.", "warn");
      return;
    }

    const nuevoId = partidos.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
    const nuevoPartido = {
      id: nuevoId,
      fechaISO: progFecha,
      hora: progHora,
      competicion: progCompeticion,
      cancha: progCancha.trim(),
      equipoLocalId: Number(progLocalId),
      equipoVisitaId: Number(progVisitaId),
      arbitroId: Number(progArbitroId),
      asistentesIds: [Number(progAsistente1Id), Number(progAsistente2Id)],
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
    };

    setPartidos((prev) => [nuevoPartido, ...prev]);
    setPartidoId(nuevoId);
    if (typeof onSincronizarPartido === "function") {
      try {
        onSincronizarPartido(nuevoPartido);
      } catch (e) {
        // Backend offline
      }
    }
    setTab("designaciones");
    mostrarToast(`Partido #${nuevoId} programado y asignado correctamente.`);
  };

  const reasignarArbitroPartido = (idObjetivo, nuevoArbitroId) => {
    const objetivo = partidos.find((p) => p.id === idObjetivo);
    if (!objetivo || !puedeCoordinar) return;
    if (objetivo.actaCerrada) {
      mostrarToast("No se puede cambiar el árbitro de un acta ya cerrada.", "warn");
      return;
    }
    const arb = ARBITROS_60.find((a) => a.id === Number(nuevoArbitroId));
    actualizarPartido(idObjetivo, (prev) => ({
      ...prev,
      arbitroId: Number(nuevoArbitroId),
    }));
    mostrarToast(`Árbitro designado: ${arb?.nombre || "#" + nuevoArbitroId}.`);
  };

  const pedirEliminarPartido = (p) => {
    if (p.estado !== "No iniciado" || p.actaCerrada) {
      mostrarToast("Solo se pueden cancelar partidos que aún no han iniciado.", "warn");
      return;
    }
    const eqL = EQUIPOS_120.find((e) => e.id === p.equipoLocalId)?.nombre;
    const eqV = EQUIPOS_120.find((e) => e.id === p.equipoVisitaId)?.nombre;
    setConfirmModal({
      titulo: "Eliminar programación de partido",
      mensaje: `¿Confirmas eliminar el encuentro ${eqL} vs ${eqV} (${p.fechaISO} ${p.hora})?`,
      peligroso: true,
      textoOk: "Eliminar partido",
      onOk: () => {
        setPartidos((prev) => {
          const restantes = prev.filter((item) => item.id !== p.id);
          if (partidoId === p.id && restantes.length > 0) setPartidoId(restantes[0].id);
          return restantes;
        });
        mostrarToast("Partido eliminado de la programación.");
      },
    });
  };

  const registrarCorreccionAuditada = (e) => {
    e.preventDefault();
    if (!puedeCoordinar) return;
    if (!motivoCorr.trim() || !detalleCorr.trim()) {
      mostrarToast("Completa motivo y detalle para autorizar la corrección.", "warn");
      return;
    }
    setConfirmModal({
      titulo: "Autorizar Corrección Auditada",
      mensaje: "Se guardará una nueva versión trazable del acta conservando el historial previo.",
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
      const filas = (partido.eventos || [])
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
          return `<tr><td>${ev.minuto}'</td><td>${ev.tipo}</td><td>${eq}</td><td>${jugTxt}</td><td>${
            ev.observacion || "-"
          }</td></tr>`;
        })
        .join("");
      const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Acta Oficial #${
        partido.id
      }</title><style>body{font-family:Arial;max-width:780px;margin:28px auto;padding:0 16px;color:#111}h1{border-bottom:3px solid #84cc16;padding-bottom:6px}table{width:100%;border-collapse:collapse;font-size:13px;margin-top:12px}th,td{border:1px solid #cbd5e1;padding:7px;text-align:left}</style></head><body><h1>ACTA DIGITAL OFICIAL · FUTBOLERO (ACTAGOL)</h1><p><strong>Folio:</strong> ACTA-2026-00${
        partido.id
      } (v${partido.correcciones.length + 1}) | <strong>Cierre:</strong> ${
        partido.fechaCierre || "-"
      }<br><strong>Partido:</strong> ${local?.nombre} ${marcador.local} - ${
        marcador.visita
      } ${visita?.nombre} | <strong>Árbitro:</strong> ${
        arbitroPrincipal?.nombre
      } | <strong>Cancha:</strong> ${
        partido.cancha
      }</p><table><thead><tr><th>Min</th><th>Evento</th><th>Equipo</th><th>Jugador</th><th>Observación</th></tr></thead><tbody>${
        filas || "<tr><td colspan='5'>Sin eventos</td></tr>"
      }</tbody></table><p><strong>Observaciones:</strong> ${
        partido.observacionesCierre || "-"
      }</p></body></html>`;
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ActaOficial_${partido.id}_${local?.nombre}_vs_${visita?.nombre}.html`.replace(
        /\s+/g,
        "_"
      );
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      mostrarToast("Acta Oficial descargada.");
    } catch (err) {
      mostrarToast("No se pudo descargar el archivo.", "warn");
    }
  };

  const cerrarModal = () => {
    if (esModoStandalone) setAbiertoLocal(false);
    else if (onCerrar) onCerrar();
  };

  if (!estaAbierto) return null;

  const partidosFiltrados = partidos.filter((p) => {
    if (filtroEstado === "abiertos") return !p.actaCerrada;
    if (filtroEstado === "cerrados") return p.actaCerrada;
    return true;
  });

  const todosEventos = partidos.flatMap((p) => p.eventos || []);
  const totalGoles = todosEventos.filter((e) => e.tipo === "Gol").length;
  const totalAmarillas = todosEventos.filter((e) => e.tipo === "Tarjeta Amarilla").length;
  const totalRojas = todosEventos.filter(
    (e) => e.tipo === "Tarjeta Roja" || e.expulsadoPorDobleAmarilla
  ).length;
  const actasCerradas = partidos.filter((p) => p.actaCerrada);

  return (
    <>
      <style>{ESTILOS_COORDINADOR}</style>

      <div
        className="co-overlay"
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrarModal();
        }}
      >
        <div className="co-modal" role="dialog" aria-modal="true" aria-label="Panel Coordinador">
          <div className="co-header">
            <div>
              <h2 className="co-title">Panel de Coordinación · ActaGol</h2>
              <p className="co-subtitle">
                Coordinador: <strong style={{ color: "#fff" }}>{usuarioActivo?.nombre}</strong> ·
                Programación, designación arbitral, revisión de actas y auditoría
              </p>
            </div>
            <button
              type="button"
              onClick={cerrarModal}
              className="co-close-btn co-no-print"
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>

          <div className="co-tabs co-no-print">
            <button
              type="button"
              onClick={() => setTab("designaciones")}
              className={`co-tab ${tab === "designaciones" ? "active" : ""}`}
            >
              Designaciones ({partidos.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("programar")}
              className={`co-tab ${tab === "programar" ? "active" : ""}`}
            >
              + Programar Partido
            </button>
            <button
              type="button"
              onClick={() => setTab("planteles")}
              className={`co-tab ${tab === "planteles" ? "active" : ""}`}
            >
              Planteles ({plantelLocal.length + plantelVisita.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("acta")}
              className={`co-tab ${tab === "acta" ? "active" : ""}`}
            >
              Acta y Auditoría {partido?.actaCerrada ? "(Cerrada)" : ""}
            </button>
            <button
              type="button"
              onClick={() => setTab("historial")}
              className={`co-tab ${tab === "historial" ? "active" : ""}`}
            >
              Historial y Estadísticas
            </button>
          </div>

          {/* 1. DESIGNACIONES Y PARTIDOS */}
          {tab === "designaciones" && (
            <div className="co-box">
              <div className="co-box-title">
                <span>Partidos y Designación de Cuerpo Arbitral</span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[
                    { id: "todos", label: `Todos (${partidos.length})` },
                    {
                      id: "abiertos",
                      label: `Pendientes / En vivo (${partidos.filter((p) => !p.actaCerrada).length})`,
                    },
                    { id: "cerrados", label: `Actas Cerradas (${actasCerradas.length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFiltroEstado(f.id)}
                      className={`co-pill ${filtroEstado === f.id ? "active" : ""}`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="co-table-wrap">
                <table className="co-table">
                  <thead>
                    <tr>
                      <th>Fecha / Torneo</th>
                      <th>Encuentro</th>
                      <th>Estado</th>
                      <th>Árbitro Principal</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {partidosFiltrados.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: "center", color: "#71717a" }}>
                          No hay partidos en esta categoría.
                        </td>
                      </tr>
                    ) : (
                      partidosFiltrados.map((p) => {
                        const eqL = EQUIPOS_120.find((e) => e.id === p.equipoLocalId);
                        const eqV = EQUIPOS_120.find((e) => e.id === p.equipoVisitaId);
                        const marc = calcularMarcadorDesdeGoles(p);
                        return (
                          <tr key={p.id}>
                            <td style={{ whiteSpace: "nowrap" }}>
                              <div>{p.fechaISO}</div>
                              <small style={{ color: "#a1a1aa" }}>
                                {p.hora} · {p.competicion}
                              </small>
                            </td>
                            <td>
                              <strong>{eqL?.nombre}</strong> {marc.local} - {marc.visita}{" "}
                              <strong>{eqV?.nombre}</strong>
                              <div style={{ fontSize: 11, color: "#a1a1aa" }}>{p.cancha}</div>
                            </td>
                            <td>
                              <span className={p.actaCerrada ? "co-badge-no" : "co-badge-ok"}>
                                {p.actaCerrada
                                  ? `Cerrada (v${p.correcciones.length + 1})`
                                  : p.estado}
                              </span>
                            </td>
                            <td>
                              <select
                                className="co-select"
                                style={{ padding: "5px 8px", fontSize: 11.5, minWidth: 170 }}
                                value={p.arbitroId}
                                disabled={p.actaCerrada || !puedeCoordinar}
                                onChange={(e) => reasignarArbitroPartido(p.id, e.target.value)}
                              >
                                {ARBITROS_60.map((a) => (
                                  <option key={a.id} value={a.id}>
                                    #{a.id} {a.nombre} ({a.categoria})
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td style={{ whiteSpace: "nowrap" }}>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button
                                  type="button"
                                  className="co-pill"
                                  onClick={() => {
                                    setPartidoId(p.id);
                                    setTab("planteles");
                                  }}
                                >
                                  Planteles
                                </button>
                                <button
                                  type="button"
                                  className="co-pill active"
                                  onClick={() => {
                                    setPartidoId(p.id);
                                    setTab("acta");
                                  }}
                                >
                                  {p.actaCerrada ? "Auditar Acta" : "Ver Acta"}
                                </button>
                                {p.estado === "No iniciado" && !p.actaCerrada && (
                                  <button
                                    type="button"
                                    className="co-pill"
                                    style={{ color: "#f87171", borderColor: "#7f1d1d" }}
                                    onClick={() => pedirEliminarPartido(p)}
                                    title="Eliminar partido programado"
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. PROGRAMAR NUEVO PARTIDO */}
          {tab === "programar" && (
            <form onSubmit={programarNuevoPartido} className="co-box">
              <div className="co-box-title">
                <span>Programar Encuentro y Asignar Cuerpo Arbitral</span>
              </div>

              <div className="co-grid-2">
                <div>
                  <label className="co-label">Competición</label>
                  <select
                    className="co-select"
                    value={progCompeticion}
                    onChange={(e) => setProgCompeticion(e.target.value)}
                  >
                    {COMPETICIONES_8.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="co-label">Recinto / Cancha</label>
                  <input
                    className="co-input"
                    value={progCancha}
                    onChange={(e) => setProgCancha(e.target.value)}
                    placeholder="Ej: Estadio Nacional"
                  />
                </div>
              </div>

              <div className="co-grid-2" style={{ marginTop: 10 }}>
                <div>
                  <label className="co-label">Fecha</label>
                  <input
                    type="date"
                    className="co-input"
                    value={progFecha}
                    onChange={(e) => setProgFecha(e.target.value)}
                  />
                </div>
                <div>
                  <label className="co-label">Hora</label>
                  <input
                    type="time"
                    className="co-input"
                    value={progHora}
                    onChange={(e) => setProgHora(e.target.value)}
                  />
                </div>
              </div>

              <div className="co-grid-2" style={{ marginTop: 10 }}>
                <div>
                  <label className="co-label">Equipo Local</label>
                  <select
                    className="co-select"
                    value={progLocalId}
                    onChange={(e) => setProgLocalId(Number(e.target.value))}
                  >
                    {EQUIPOS_120.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        #{eq.id} {eq.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="co-label">Equipo Visitante</label>
                  <select
                    className="co-select"
                    value={progVisitaId}
                    onChange={(e) => setProgVisitaId(Number(e.target.value))}
                  >
                    {EQUIPOS_120.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        #{eq.id} {eq.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="co-grid-3" style={{ marginTop: 10 }}>
                <div>
                  <label className="co-label">Árbitro Principal</label>
                  <select
                    className="co-select"
                    value={progArbitroId}
                    onChange={(e) => setProgArbitroId(Number(e.target.value))}
                  >
                    {ARBITROS_60.map((a) => (
                      <option key={a.id} value={a.id}>
                        #{a.id} {a.nombre} ({a.categoria})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="co-label">Asistente 1</label>
                  <select
                    className="co-select"
                    value={progAsistente1Id}
                    onChange={(e) => setProgAsistente1Id(Number(e.target.value))}
                  >
                    {ARBITROS_60.map((a) => (
                      <option key={a.id} value={a.id}>
                        #{a.id} {a.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="co-label">Asistente 2</label>
                  <select
                    className="co-select"
                    value={progAsistente2Id}
                    onChange={(e) => setProgAsistente2Id(Number(e.target.value))}
                  >
                    {ARBITROS_60.map((a) => (
                      <option key={a.id} value={a.id}>
                        #{a.id} {a.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={!puedeCoordinar}
                className="co-btn-lime"
                style={{ marginTop: 14 }}
              >
                Confirmar Programación y Designación
              </button>
            </form>
          )}

          {/* 3. REVISIÓN DE PLANTELES */}
          {tab === "planteles" && partido && (
            <div style={{ marginTop: 14 }}>
              <div style={{ marginBottom: 10 }}>
                <select
                  className="co-select"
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

              <div className="co-grid-2">
                {[
                  {
                    titulo: local?.nombre,
                    rol: "Local",
                    validado: partido.validacionLocal,
                    lista: plantelLocal,
                  },
                  {
                    titulo: visita?.nombre,
                    rol: "Visita",
                    validado: partido.validacionVisita,
                    lista: plantelVisita,
                  },
                ].map((bloque) => (
                  <div key={bloque.rol} className="co-box" style={{ marginTop: 0 }}>
                    <div className="co-box-title">
                      <span>
                        {bloque.titulo} <small style={{ color: "#a1a1aa" }}>({bloque.rol})</small>
                      </span>
                      <span className={bloque.validado ? "co-badge-ok" : "co-badge-no"}>
                        {bloque.validado ? "✓ Validado por árbitro" : "Pendiente"}
                      </span>
                    </div>
                    <div className="co-roster-list">
                      {bloque.lista.map((j) => {
                        const am = amarillas[j.id] || 0;
                        const exp = expulsados.has(j.id);
                        return (
                          <div
                            key={j.id}
                            className={`co-player-row ${!j.habilitado ? "blocked" : ""}`}
                          >
                            <div>
                              <strong style={{ color: "#a3e635", marginRight: 6 }}>
                                #{j.dorsal}
                              </strong>
                              <strong style={{ color: "#fff" }}>{j.nombre}</strong>
                              {j.esCapitan && (
                                <span style={{ color: "#fcd34d", marginLeft: 5, fontSize: 10 }}>
                                  (C)
                                </span>
                              )}
                              {am > 0 && <span style={{ marginLeft: 5 }}>{"🟨".repeat(am)}</span>}
                              {exp && (
                                <span
                                  style={{
                                    color: "#f87171",
                                    marginLeft: 5,
                                    fontSize: 10,
                                    fontWeight: 800,
                                  }}
                                >
                                  EXP
                                </span>
                              )}
                              <div style={{ fontSize: 10.5, color: "#a1a1aa" }}>
                                {j.posicion} · {j.esTitular ? "Titular" : "Suplente"} · ID #{j.id}
                              </div>
                            </div>
                            <span className={j.habilitado ? "co-badge-ok" : "co-badge-no"}>
                              {j.habilitado ? "Habilitado" : "Inhabilitado"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. ACTA DIGITAL Y CORRECCIONES AUDITADAS */}
          {tab === "acta" && partido && (
            <div>
              <div style={{ marginTop: 12 }} className="co-no-print">
                <select
                  className="co-select"
                  value={partido.id}
                  onChange={(e) => setPartidoId(Number(e.target.value))}
                >
                  {partidos.map((p) => {
                    const l = EQUIPOS_120.find((x) => x.id === p.equipoLocalId)?.nombre;
                    const v = EQUIPOS_120.find((x) => x.id === p.equipoVisitaId)?.nombre;
                    return (
                      <option key={p.id} value={p.id}>
                        {p.fechaISO} · {l} vs {v} ({p.actaCerrada ? "Acta Cerrada" : p.estado})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="co-box">
                <div className="co-box-title">
                  <span>
                    FOLIO ACTA-2026-00{partido.id} · v{partido.correcciones.length + 1}
                  </span>
                  <div className="co-no-print" style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      disabled={!partido.actaCerrada}
                      onClick={descargarActaOficial}
                      className="co-pill active"
                    >
                      ⬇ Descargar Acta
                    </button>
                    <button
                      type="button"
                      disabled={!partido.actaCerrada}
                      onClick={() => window.print()}
                      className="co-pill"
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
                  · Árbitro: {arbitroPrincipal?.nombre} · {partido.cancha}
                </div>

                <div className="co-table-wrap">
                  <table className="co-table">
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
                      {(partido.eventos || []).length === 0 ? (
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

              <div className="co-box co-no-print">
                <div className="co-box-title">
                  <span>Historial de Correcciones Auditadas ({partido.correcciones.length})</span>
                </div>

                {partido.correcciones.length === 0 ? (
                  <div style={{ fontSize: 12, color: "#71717a" }}>
                    Sin correcciones posteriores al cierre (Versión original v1).
                  </div>
                ) : (
                  partido.correcciones.map((c) => (
                    <div key={c.version} className="co-event-item">
                      <div
                        style={{
                          width: "100%",
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 11,
                        }}
                      >
                        <strong style={{ color: "#a3e635" }}>Versión v{c.version} · Auditada</strong>
                        <span style={{ color: "#a1a1aa" }}>
                          {c.fecha} · {c.responsable}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, color: "#fff" }}>{c.motivo}</div>
                      <div style={{ color: "#d4d4d8" }}>{c.detalle}</div>
                    </div>
                  ))
                )}

                {puedeCoordinar && partido.actaCerrada ? (
                  <form
                    onSubmit={registrarCorreccionAuditada}
                    style={{ marginTop: 12, borderTop: "1px solid #2b2b2b", paddingTop: 12 }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", marginBottom: 8 }}>
                      Autorizar corrección justificada (Coordinador)
                    </div>
                    <div className="co-grid-2">
                      <input
                        className="co-input"
                        value={motivoCorr}
                        onChange={(e) => setMotivoCorr(e.target.value)}
                        placeholder="Motivo de la corrección"
                      />
                      <input
                        className="co-input"
                        value={detalleCorr}
                        onChange={(e) => setDetalleCorr(e.target.value)}
                        placeholder="Detalle autorizado"
                      />
                    </div>
                    <button type="submit" className="co-btn-lime" style={{ marginTop: 10 }}>
                      Registrar Versión Auditada
                    </button>
                  </form>
                ) : (
                  <div style={{ marginTop: 10, fontSize: 11.5, color: "#a1a1aa" }}>
                    🔒{" "}
                    {partido.actaCerrada
                      ? "Solo un Coordinador puede registrar correcciones auditadas sobre un acta cerrada."
                      : "Las correcciones auditadas se habilitan una vez que el árbitro cierra el acta."}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. HISTORIAL Y ESTADÍSTICAS */}
          {tab === "historial" && (
            <div className="co-box">
              <div className="co-box-title">
                <span>Resumen Estadístico e Historial de Actas</span>
              </div>

              <div className="co-grid-4">
                <div className="co-stat-card">
                  <div style={{ fontSize: 10.5, color: "#a1a1aa" }}>ACTAS CERRADAS</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#a3e635" }}>
                    {actasCerradas.length} / {partidos.length}
                  </div>
                </div>
                <div className="co-stat-card">
                  <div style={{ fontSize: 10.5, color: "#a1a1aa" }}>GOLES REGISTRADOS</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>{totalGoles}</div>
                </div>
                <div className="co-stat-card">
                  <div style={{ fontSize: 10.5, color: "#a1a1aa" }}>TARJETAS AMARILLAS</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#fde047" }}>
                    {totalAmarillas}
                  </div>
                </div>
                <div className="co-stat-card">
                  <div style={{ fontSize: 10.5, color: "#a1a1aa" }}>EXPULSIONES</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#f87171" }}>{totalRojas}</div>
                </div>
              </div>

              <div className="co-table-wrap">
                <table className="co-table">
                  <thead>
                    <tr>
                      <th>Folio</th>
                      <th>Encuentro y Resultado</th>
                      <th>Árbitro</th>
                      <th>Versión / Auditoría</th>
                      <th>Acta</th>
                    </tr>
                  </thead>
                  <tbody>
                    {actasCerradas.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: "center", color: "#71717a" }}>
                          Aún no hay actas cerradas en el historial.
                        </td>
                      </tr>
                    ) : (
                      actasCerradas.map((p) => {
                        const eqL = EQUIPOS_120.find((e) => e.id === p.equipoLocalId);
                        const eqV = EQUIPOS_120.find((e) => e.id === p.equipoVisitaId);
                        const arb = ARBITROS_60.find((a) => a.id === p.arbitroId);
                        const marc = calcularMarcadorDesdeGoles(p);
                        return (
                          <tr key={p.id}>
                            <td style={{ color: "#a3e635", fontWeight: 700 }}>ACTA-00{p.id}</td>
                            <td>
                              {eqL?.nombre}{" "}
                              <strong>
                                {marc.local} - {marc.visita}
                              </strong>{" "}
                              {eqV?.nombre}
                              <div style={{ fontSize: 10.5, color: "#a1a1aa" }}>
                                Cierre: {p.fechaCierre}
                              </div>
                            </td>
                            <td>{arb?.nombre}</td>
                            <td>
                              v{p.correcciones.length + 1} ({p.correcciones.length} correcciones)
                            </td>
                            <td>
                              <button
                                type="button"
                                className="co-pill active"
                                onClick={() => {
                                  setPartidoId(p.id);
                                  setTab("acta");
                                }}
                              >
                                Abrir / Corregir
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {confirmModal && (
        <div className="co-confirm-backdrop co-no-print">
          <div className="co-confirm-card">
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#a3e635" }}>
              {confirmModal.titulo}
            </h3>
            <p style={{ marginTop: 8, fontSize: 12.5, color: "#d4d4d8", lineHeight: 1.5 }}>
              {confirmModal.mensaje}
            </p>
            {confirmModal.detalles && (
              <div
                style={{
                  marginTop: 10,
                  background: "#090909",
                  border: "1px solid #333",
                  borderRadius: 9,
                  padding: 10,
                  fontSize: 11.5,
                  color: "#d4d4d8",
                }}
              >
                {confirmModal.detalles.map((d, i) => (
                  <div key={i}>• {d}</div>
                ))}
              </div>
            )}
            <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" onClick={() => setConfirmModal(null)} className="co-pill">
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmModal.onOk;
                  setConfirmModal(null);
                  if (fn) fn();
                }}
                className={confirmModal.peligroso ? "co-btn-red" : "co-btn-lime"}
                style={{ width: "auto", padding: "8px 16px" }}
              >
                {confirmModal.textoOk || "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`co-toast co-no-print ${toast.tipo === "warn" ? "warn" : ""}`}>
          {toast.tipo === "warn" ? "⚠ " : "✓ "}
          {toast.texto}
        </div>
      )}
    </>
  );
}