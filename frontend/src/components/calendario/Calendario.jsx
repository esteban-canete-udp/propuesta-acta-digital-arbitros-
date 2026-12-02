import { useState } from "react";
import "../../estilo/Calendario.css";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const DIAS_SEMANA = ["LU", "MA", "MI", "JU", "VI", "SÁ", "DO"];

export default function Calendario({
  partidos = [],
  fechaSeleccionada,
  onSeleccionarFecha,
}) {
  const [mesActual, setMesActual] = useState(() => {
    if (fechaSeleccionada) {
      const [y, m] = fechaSeleccionada.split("-").map(Number);
      return new Date(y, m - 1, 1);
    }
    return new Date(2026, 8, 1); // Septiembre 2026 por defecto
  });

  const anio = mesActual.getFullYear();
  const mes = mesActual.getMonth();

  // Fechas en formato YYYY-MM-DD que tienen partidos
  const diasConPartidos = new Set(partidos.map((p) => p.fecha));

  const primerDiaSemana = new Date(anio, mes, 1).getDay();
  const offsetLunes = primerDiaSemana === 0 ? 6 : primerDiaSemana - 1;
  const totalDiasMes = new Date(anio, mes + 1, 0).getDate();

  const cambiarMes = (delta) => {
    setMesActual(new Date(anio, mes + delta, 1));
  };

  const formatearFechaISO = (dia) => {
    const mm = String(mes + 1).padStart(2, "0");
    const dd = String(dia).padStart(2, "0");
    return `${anio}-${mm}-${dd}`;
  };

  const celdas = [];
  for (let i = 0; i < offsetLunes; i++) celdas.push(null);
  for (let d = 1; d <= totalDiasMes; d++) celdas.push(d);

  return (
    <aside className="columna-derecha-calendario">
      <div className="calendario-contenedor">
        <div className="calendario-cabecera">
          <h2 className="calendario-titulo">{MESES[mes]}</h2>
          <div className="calendario-flechas">
            <button
              type="button"
              className="cal-flecha-btn"
              onClick={() => cambiarMes(-1)}
              title="Mes anterior"
            >
              ‹
            </button>
            <button
              type="button"
              className="cal-flecha-btn"
              onClick={() => cambiarMes(1)}
              title="Mes siguiente"
            >
              ›
            </button>
          </div>
        </div>

        <div className="calendario-separador" />

        <p className="calendario-subtitulo">
        </p>

        <div className="calendario-grilla">
          {DIAS_SEMANA.map((dia) => (
            <div key={dia} className="cal-encabezado-dia">
              {dia}
            </div>
          ))}

          {celdas.map((dia, index) => {
            if (!dia) {
              return <div key={`vacio-${index}`} className="cal-vacio" />;
            }

            const fechaISO = formatearFechaISO(dia);
            const tienePartidos = diasConPartidos.has(fechaISO);
            const estaSeleccionado = fechaSeleccionada === fechaISO;

            return (
              <button
                key={fechaISO}
                type="button"
                onClick={() =>
                  onSeleccionarFecha &&
                  onSeleccionarFecha(estaSeleccionado ? null : fechaISO)
                }
                className={`cal-celda-dia ${
                  tienePartidos ? "tiene-partidos" : ""
                } ${estaSeleccionado ? "seleccionado" : ""}`}
              >
                {dia}
              </button>
            );
          })}
        </div>

        {fechaSeleccionada && onSeleccionarFecha && (
          <button
            type="button"
            className="cal-limpiar-filtro"
            onClick={() => onSeleccionarFecha(null)}
          >
            Ver todos los días ✕
          </button>
        )}
      </div>
    </aside>
  );
}