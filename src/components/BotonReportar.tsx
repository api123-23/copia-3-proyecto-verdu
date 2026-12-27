"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icono } from "@/components/Icono";
import { IconoLinea } from "@/components/IconoLinea";
import { enviarReportesPendientes, reportar } from "@/lib/reportes";

/** Botón rojo "Reportar": abre una ventana para escribir un problema de la app. */
export function BotonReportar({ usuario, className = "" }: { usuario: string; className?: string }) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<"escribir" | "enviando" | "enviado" | "guardado" | "error">("escribir");
  const botonRef = useRef<HTMLButtonElement>(null);
  const campoRef = useRef<HTMLTextAreaElement>(null);
  const fondoRef = useRef<HTMLDivElement>(null);
  const terminado = estado === "enviado" || estado === "guardado";

  useEffect(() => {
    void enviarReportesPendientes();
    window.addEventListener("online", enviarReportesPendientes);
    return () => window.removeEventListener("online", enviarReportesPendientes);
  }, [usuario]);

  useEffect(() => {
    if (!abierto) return;
    const boton = botonRef.current;
    const scrollPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Al abrir el teclado, el iPhone a veces corre la pantalla y el título quedaba tapado por la hora.
    const vista = window.visualViewport;
    const acomodar = () => {
      const fondo = fondoRef.current;
      if (!fondo || !vista) return;
      const conZoom = vista.scale > 1.01;
      fondo.style.translate = conZoom ? "" : `0 ${vista.offsetTop}px`;
      fondo.style.paddingBottom = conZoom ? "" : `${Math.max(0, fondo.offsetHeight - vista.height) + 12}px`;
    };
    vista?.addEventListener("resize", acomodar);
    vista?.addEventListener("scroll", acomodar);
    acomodar();
    campoRef.current?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = scrollPrevio;
      vista?.removeEventListener("resize", acomodar);
      vista?.removeEventListener("scroll", acomodar);
      window.removeEventListener("keydown", tecla);
      boton?.focus({ preventScroll: true });
    };
  }, [abierto]);

  function abrir() {
    if (terminado) setEstado("escribir");
    setAbierto(true);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const problema = texto.trim();
    if (!problema || estado === "enviando") return;
    setEstado("enviando");
    const resultado = await reportar(usuario, problema);
    if (resultado !== "error") setTexto("");
    setEstado(resultado);
  }

  return (
    <>
      <button
        ref={botonRef}
        type="button"
        onClick={abrir}
        data-tutorial="reportar"
        aria-haspopup="dialog"
        aria-expanded={abierto}
        className={`boton-reportar relative inline-flex h-9 items-center gap-1.5 rounded border border-error px-2.5 text-[12px] font-bold uppercase tracking-wider text-error transition-all after:absolute after:-inset-1 hover:bg-error/10 active:scale-95 min-[380px]:px-3 ${className}`}
      >
        <IconoLinea nombre="alerta" className="hidden h-4 w-4 min-[380px]:block" grosor={2.2} />
        Reportar
      </button>

      {abierto ? createPortal(
        // Arriba en el celular: abajo, el teclado taparía el botón Enviar.
        <div
          ref={fondoRef}
          className="modal-backdrop-in fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/50 px-3 pb-3 sm:items-center"
          style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.75rem)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setAbierto(false); }}
        >
          <form onSubmit={enviar} role="dialog" aria-modal="true" aria-label="Reportar un problema" className="modal-panel-in w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline-variant px-4 py-2">
              <h2 className="text-[17px] font-bold text-on-surface">Reportar un problema</h2>
              <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-on-surface-variant active:scale-95">
                <Icono nombre="close" className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-4">
              {terminado ? (
                <p role="status" className="py-3 text-center text-[15px] text-on-surface">
                  {estado === "enviado"
                    ? "Gracias, ya lo recibimos."
                    : "Quedó guardado en este dispositivo. Se envía solo cuando haya conexión."}
                </p>
              ) : (
                <label className="block">
                  <span className="block text-[16px] font-bold leading-snug text-on-surface">¿Tenés un problema con la aplicación? Escribilo acá.</span>
                  <span className="mb-3 mt-1 block text-[14px] leading-snug text-on-surface-variant">Contalo con tus palabras: qué estabas haciendo y qué pasó.</span>
                  <textarea
                    ref={campoRef}
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    maxLength={2000}
                    rows={5}
                    readOnly={estado === "enviando"}
                    placeholder="Ej: toco Descargar y no pasa nada"
                    className="filter-control block w-full resize-none rounded-xl border border-outline-variant bg-white p-3 text-[16px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>
              )}
              {estado === "error" ? <p role="alert" className="text-[13px] font-bold text-error">No se pudo guardar. Probá de nuevo.</p> : null}
              {terminado ? (
                <button type="button" onClick={() => setAbierto(false)} className="h-12 w-full rounded-xl bg-primary text-[15px] font-bold text-on-primary active:scale-[0.98]">Listo</button>
              ) : (
                <button type="submit" disabled={!texto.trim() || estado === "enviando"} className="h-12 w-full rounded-xl bg-primary text-[15px] font-bold text-on-primary active:scale-[0.98] disabled:opacity-40">
                  {estado === "enviando" ? "Enviando…" : "Enviar"}
                </button>
              )}
            </div>
          </form>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
