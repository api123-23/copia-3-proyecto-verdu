"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconoLinea } from "@/components/IconoLinea";
import { TODOS, type EstadoInforme } from "@/lib/estados";

/** Colores de la categoría para las clases .con-estado de globals.css. */
export function variablesEstado(e: EstadoInforme | undefined): React.CSSProperties {
  return e ? ({ "--estado": e.color, "--estado-claro": `${e.color}38`, "--estado-oscuro": `${e.color}55` } as React.CSSProperties) : {};
}

const Punto = ({ color, className = "h-[9px] w-[9px]" }: { color: string; className?: string }) => (
  <span aria-hidden="true" className={`shrink-0 rounded-[2px] ${className}`} style={{ background: color }} />
);

/** Barra para elegir qué informes se ven: una categoría o todos. */
export function BarraEstados({ categorias, vista, onElegir }: { categorias: EstadoInforme[]; vista: string; onElegir: (vista: string) => void }) {
  const elegidoRef = useRef<HTMLButtonElement>(null);
  // Con muchas categorías la barra se desliza: la elegida queda siempre a la vista.
  useEffect(() => {
    const boton = elegidoRef.current, barra = boton?.parentElement;
    if (boton && barra) barra.scrollLeft = boton.offsetLeft - (barra.clientWidth - boton.offsetWidth) / 2;
  }, [vista, categorias]);
  return (
    <div role="group" aria-label="Estado de los informes" className="barra-estados relative flex overflow-x-auto rounded border border-outline-variant bg-white lg:w-fit">
      {[...categorias.map((c) => ({ clave: c.clave, nombre: c.nombre, color: c.color as string | null })), { clave: TODOS, nombre: "Todos", color: null }].map((c) => {
        const elegido = c.clave === vista;
        return (
          <button
            key={c.clave}
            ref={elegido ? elegidoRef : undefined}
            type="button"
            aria-pressed={elegido}
            onClick={() => onElegir(c.clave)}
            className={`inline-flex h-11 flex-[1_0_auto] items-center justify-center gap-1.5 whitespace-nowrap border-outline-variant px-1.5 text-[12px] font-bold text-primary transition-colors min-[380px]:px-2 min-[380px]:text-[13px] lg:h-10 lg:px-6 [&+&]:border-l ${elegido ? "barra-estados-elegido" : "hover:bg-surface-container-low"}`}
            style={elegido && c.color ? { boxShadow: `inset 0 -3px 0 ${c.color}` } : undefined}
          >
            {c.color ? <Punto color={c.color} /> : null}
            {c.nombre}
          </button>
        );
      })}
    </div>
  );
}

/** Botón con el estado del informe; al tocarlo se elige otro. */
export function EtiquetaEstado({ estado, guardando, onAbrir, className = "" }: { estado: EstadoInforme; guardando: boolean; onAbrir: (boton: HTMLElement) => void; className?: string }) {
  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-label={`Estado: ${estado.nombre}. Cambiar`}
      disabled={guardando}
      onClick={(e) => { e.stopPropagation(); onAbrir(e.currentTarget); }}
      onKeyDown={(e) => e.stopPropagation()}
      className={`etiqueta-estado relative inline-flex h-[30px] min-w-0 items-center gap-1.5 rounded border px-2 text-[11px] font-bold uppercase transition-all max-[379px]:gap-1 max-[379px]:px-1.5 after:absolute after:-inset-1.5 active:scale-95 disabled:opacity-60 ${className}`}
      style={{ borderColor: estado.color }}
    >
      {guardando ? <span className="h-[9px] w-[9px] shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Punto color={estado.color} />}
      <span className="truncate">{estado.nombre}</span>
      <IconoLinea nombre="chevron" className="h-3 w-3 shrink-0 rotate-90" grosor={2.6} />
    </button>
  );
}

const ANCHO_MENU = 208;
const ALTO_OPCION = 48;

/** Lista de categorías para elegir, pegada al botón que la abrió. */
export function MenuEstado({ boton, categorias, actual, onElegir, onCerrar }: { boton: HTMLElement; categorias: EstadoInforme[]; actual: string; onElegir: (clave: string) => void; onCerrar: () => void }) {
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    menuRef.current?.querySelector<HTMLElement>("[aria-checked=true], button")?.focus({ preventScroll: true });
    // La lista queda quieta mientras se elige (como en las demás ventanas).
    const scrollPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("resize", onCerrar);
    return () => {
      document.body.style.overflow = scrollPrevio;
      window.removeEventListener("resize", onCerrar);
      if (boton.isConnected) boton.focus({ preventScroll: true });
    };
  }, [boton, onCerrar]);

  function tecla(e: React.KeyboardEvent) {
    if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); onCerrar(); }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const opciones = [...(menuRef.current?.querySelectorAll<HTMLElement>("button") ?? [])];
    opciones[(opciones.indexOf(document.activeElement as HTMLElement) + (e.key === "ArrowDown" ? 1 : -1) + opciones.length) % opciones.length]?.focus();
  }

  const [r] = useState(() => boton.getBoundingClientRect());
  const alto = Math.min(categorias.length * ALTO_OPCION + 2, window.innerHeight - 24);
  const abajo = r.bottom + 4 + alto <= window.innerHeight - 8;
  const top = Math.max(12, abajo ? r.bottom + 4 : r.top - 4 - alto);
  const left = Math.max(12, Math.min(r.left, window.innerWidth - ANCHO_MENU - 12));

  return createPortal(
    <div className="fixed inset-0 z-[70]" onClick={onCerrar}>
      <div ref={menuRef} role="menu" aria-label="Cambiar estado" onKeyDown={tecla} onClick={(e) => e.stopPropagation()} className="menu-estado absolute divide-y divide-outline-variant overflow-y-auto rounded border border-outline-variant bg-white shadow-xl" style={{ top, left, width: ANCHO_MENU, maxHeight: alto }}>
        {categorias.map((c) => (
          <button key={c.clave} type="button" role="menuitemradio" aria-checked={c.clave === actual} onClick={() => onElegir(c.clave)} className="flex w-full items-center gap-2.5 px-3 text-left text-[15px] font-bold text-on-surface hover:bg-surface-container-low focus:outline-none focus-visible:bg-surface-container-low" style={{ height: ALTO_OPCION - 1, background: c.clave === actual ? `${c.color}22` : undefined }}>
            <Punto color={c.color} className="h-3 w-3" />
            <span className="truncate">{c.nombre}</span>
            {c.clave === actual ? <span aria-hidden="true" className="ml-auto">✓</span> : null}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}
