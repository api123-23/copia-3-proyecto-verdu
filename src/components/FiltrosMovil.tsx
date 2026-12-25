"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icono } from "@/components/Icono";
import { IconoLinea } from "@/components/IconoLinea";

export type FiltroMovil = {
  clave: "cliente" | "tecnico" | "equipo" | "numero" | "fecha";
  valor: string;
  /** Texto de la etiqueta cuando está activo. */
  texto: string;
  cambiar: (valor: string) => void;
};
type Opcion = { valor: string; texto: string };

// 16 px: con menos, el iPhone hace zoom al tocar el campo.
const CAMPO = "filter-control block h-12 w-full min-w-0 appearance-none rounded-xl border border-outline-variant bg-white px-3 text-[16px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary";
const ETIQUETA = "mb-1 block text-[12px] font-bold text-on-surface-variant";

/** Filtros de la lista para el celular: botón, etiquetas activas y panel inferior. */
export function FiltrosMovil({ filtros, clientes, tecnicos, equipos, resultado, onLimpiar }: {
  filtros: Record<FiltroMovil["clave"], FiltroMovil>;
  clientes: string[];
  tecnicos: Opcion[];
  equipos: Opcion[];
  /** "12 informes", o "Buscando…" mientras responde el servidor. */
  resultado: string;
  onLimpiar: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const activos = Object.values(filtros).filter((f) => f.valor.trim());
  const { cliente, tecnico, equipo, numero, fecha } = filtros;
  const buscado = cliente.valor.trim().toLowerCase();
  const sugerencias = buscado && !clientes.some((c) => c.toLowerCase() === buscado) ? clientes.slice(0, 5) : [];

  useEffect(() => {
    if (!abierto) return;
    const boton = botonRef.current;
    const scrollPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = scrollPrevio;
      window.removeEventListener("keydown", tecla);
      boton?.focus({ preventScroll: true });
    };
  }, [abierto]);

  const selector = (filtro: FiltroMovil, titulo: string, opciones: Opcion[]) => (
    <label className="block">
      <span className={ETIQUETA}>{titulo}</span>
      <span className="relative block">
        <select value={filtro.valor} onChange={(e) => filtro.cambiar(e.target.value)} className={`${CAMPO} pr-10 ${filtro.valor ? "font-bold" : ""}`}>
          <option value="">Todos</option>
          {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
        </select>
        <IconoLinea nombre="chevron" className="pointer-events-none absolute right-3 top-4 h-4 w-4 rotate-90 text-on-surface-variant" grosor={2.2} />
      </span>
    </label>
  );

  return (
    <>
      <button
        ref={botonRef}
        type="button"
        onClick={() => setAbierto(true)}
        aria-haspopup="dialog"
        aria-expanded={abierto}
        className={`relative inline-flex h-9 items-center gap-1.5 rounded border px-3 text-[12px] font-bold uppercase tracking-wider transition-all after:absolute after:-inset-1 active:scale-95 ${activos.length ? "border-primary bg-primary text-on-primary" : "border-outline-variant text-primary"}`}
      >
        {/* Con filtros puestos, el número va en lugar del ícono: así entra Reportar en el renglón. */}
        {activos.length ? null : <IconoLinea nombre="filtro" className="h-4 w-4" grosor={2.2} />}
        Filtrar
        {activos.length ? <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-on-primary px-1 text-[12px] text-primary" aria-label={`${activos.length} activos`}>{activos.length}</span> : null}
      </button>

      {activos.length ? (
        <div className="order-2 flex w-full flex-wrap items-center gap-2" aria-label="Filtros activos">
          {activos.map((f) => (
            <button key={f.clave} type="button" onClick={() => f.cambiar("")} aria-label={`Quitar filtro ${f.texto}`} className="inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-primary/40 bg-surface-container-low px-3 text-[13px] font-medium text-primary active:scale-95">
              <span className="truncate">{f.texto}</span>
              <Icono nombre="close" className="h-3.5 w-3.5 shrink-0" />
            </button>
          ))}
          <span className="text-[12px] font-bold text-on-surface-variant" aria-live="polite">{resultado}</span>
        </div>
      ) : null}

      {abierto ? createPortal(
        <div className="modal-backdrop-in fixed inset-0 z-[80] flex items-end bg-black/50" onClick={(e) => { if (e.target === e.currentTarget) setAbierto(false); }}>
          <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Filtrar informes" className="modal-panel-in flex max-h-[88dvh] w-full flex-col rounded-t-3xl bg-white shadow-2xl outline-none">
            <div className="flex items-center justify-between border-b border-outline-variant px-4 py-2">
              <h2 className="text-[17px] font-bold text-on-surface">Filtrar informes</h2>
              <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-on-surface-variant active:scale-95">
                <Icono nombre="close" className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
              <div>
                <label htmlFor="filtro-movil-cliente" className={ETIQUETA}>Cliente</label>
                <div className="relative">
                  <IconoLinea nombre="buscar" className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-on-surface-variant" />
                  <input id="filtro-movil-cliente" type="text" enterKeyHint="search" autoComplete="off" autoCorrect="off" placeholder="Escribí el nombre" value={cliente.valor} onChange={(e) => cliente.cambiar(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} className={`${CAMPO} pl-10`} />
                </div>
                {sugerencias.length ? (
                  <ul className="mt-1 divide-y divide-outline-variant overflow-hidden rounded-xl border border-outline-variant" aria-label="Clientes sugeridos">
                    {sugerencias.map((nombre) => (
                      <li key={nombre}><button type="button" onClick={() => cliente.cambiar(nombre)} className="block min-h-11 w-full truncate px-3 text-left text-[15px] text-on-surface active:bg-surface-container-low">{nombre}</button></li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {selector(tecnico, "Técnico", tecnicos)}
              {selector(equipo, "Equipo", equipos)}
              <div className="grid grid-cols-2 gap-3">
                <label className="block min-w-0">
                  <span className={ETIQUETA}>Número</span>
                  <input type="text" inputMode="numeric" autoComplete="off" placeholder="Ej: 244" value={numero.valor} onChange={(e) => numero.cambiar(e.target.value)} className={CAMPO} />
                </label>
                <label className="block min-w-0">
                  <span className={ETIQUETA}>Fecha</span>
                  {/* Vacío, algunos navegadores muestran la fecha de hoy en gris: parece un filtro puesto. */}
                  <span className="relative block">
                    <input type="date" value={fecha.valor} onChange={(e) => fecha.cambiar(e.target.value)} className={`${CAMPO} !flex items-center ${fecha.valor ? "" : "[&::-webkit-datetime-edit]:opacity-0"}`} />
                    {fecha.valor ? null : <span className="pointer-events-none absolute left-3 top-3 text-[16px] text-on-surface">Todas</span>}
                  </span>
                </label>
              </div>
            </div>
            <div className="flex gap-3 border-t border-outline-variant px-4 pt-3" style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.75rem)" }}>
              <button type="button" onClick={onLimpiar} disabled={!activos.length} className="h-12 rounded-xl border border-outline-variant px-5 text-[14px] font-bold text-primary active:scale-95 disabled:opacity-40">Limpiar</button>
              <button type="button" onClick={() => setAbierto(false)} className="h-12 flex-1 rounded-xl bg-primary text-[15px] font-bold text-on-primary active:scale-[0.98]" aria-live="polite">{/^\d/.test(resultado) ? `Ver ${resultado}` : resultado}</button>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
