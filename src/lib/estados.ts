import { supabase } from "./supabase";

// Estado de seguimiento de cada informe (solo admin y master). Las categorías se
// editan en Supabase (tabla estados_informe); acá solo se conoce "pendiente",
// que es el estado de todo informe que nadie clasificó.
export type EstadoInforme = { clave: string; nombre: string; color: string; activo: boolean };

export const PENDIENTE = "pendiente";
export const TODOS = "todos";

const CLAVE_CATEGORIAS = "verdu-estados-informe";
const claveVista = (uid: string) => `verdu-vista-estado-${uid}`;
const PENDIENTE_BASE: EstadoInforme = { clave: PENDIENTE, nombre: "Pendiente", color: "#1d6fd1", activo: true };

/** Categorías guardadas en el equipo: la barra aparece al instante. */
export function leerCategorias(): EstadoInforme[] {
  try {
    const lista = JSON.parse(localStorage.getItem(CLAVE_CATEGORIAS) ?? "[]");
    if (Array.isArray(lista) && lista.length) return lista;
  } catch {
    /* sin almacenamiento */
  }
  return [PENDIENTE_BASE];
}

export async function traerCategorias(): Promise<EstadoInforme[]> {
  const { data, error } = await supabase().from("estados_informe").select("clave, nombre, color, activo").order("orden").order("clave");
  if (error) throw error;
  const lista = (data ?? []) as EstadoInforme[];
  const completa = lista.some((e) => e.clave === PENDIENTE) ? lista : [PENDIENTE_BASE, ...lista];
  try {
    localStorage.setItem(CLAVE_CATEGORIAS, JSON.stringify(completa));
  } catch {
    /* sin almacenamiento: se vuelve a pedir */
  }
  return completa;
}

/** Último filtro elegido por esta cuenta en este equipo. */
export function leerVista(uid: string): string {
  try {
    return localStorage.getItem(claveVista(uid)) ?? PENDIENTE;
  } catch {
    return PENDIENTE;
  }
}

export function guardarVista(uid: string, vista: string) {
  try {
    localStorage.setItem(claveVista(uid), vista);
  } catch {
    /* sin almacenamiento: dura hasta cerrar */
  }
}

export async function cambiarEstado(informeId: string, estado: string): Promise<void> {
  const tabla = supabase().from("informes_estado");
  const { error } = estado === PENDIENTE
    ? await tabla.delete().eq("informe_id", informeId)
    : await tabla.upsert({ informe_id: informeId, estado });
  if (error) throw error;
}
