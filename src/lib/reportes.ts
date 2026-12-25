// Reportes del botón "Reportar" (tabla reportes de schema.sql). Se guardan
// primero en el celular y se borran de ahí recién cuando el servidor los tiene.

type Reporte = {
  usuario: string;
  clave: string;
  fecha: string;
  problema: string;
  version: string | null;
  dispositivo: string;
};

const CLAVE = "verdu-reportes-pendientes";
const ESPERA_MS = 10_000;
const YA_EXISTE = "23505";

let envio: Promise<void> | null = null;

function leer(): Reporte[] {
  try {
    const lista = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function guardar(lista: Reporte[]): boolean {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

async function enviar(): Promise<void> {
  const { supabase } = await import("./supabase");
  const { data } = await supabase().auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return;
  const probados = new Set<string>();
  for (;;) {
    // Se relee en cada vuelta: puede haberse escrito otro mientras se enviaba.
    // Los de otro usuario del mismo celular esperan a que entre esa persona.
    const reporte = leer().find((r) => r.usuario === uid && !probados.has(r.clave));
    if (!reporte) return;
    probados.add(reporte.clave);
    const { clave, fecha, problema, version, dispositivo } = reporte;
    const { error } = await supabase().from("reportes").insert({ clave, fecha, problema, version, dispositivo });
    if (!error || error.code === YA_EXISTE) guardar(leer().filter((r) => r.clave !== clave));
  }
}

/** Manda los reportes que quedaron en el celular. Nunca rechaza. */
export function enviarReportesPendientes(): Promise<void> {
  if (!navigator.onLine || leer().length === 0) return Promise.resolve();
  envio ??= enviar().catch(() => {}).finally(() => { envio = null; });
  return envio;
}

/** "guardado": quedó en el celular y sale solo cuando haya conexión. */
export async function reportar(usuario: string, problema: string): Promise<"enviado" | "guardado" | "error"> {
  const ua = navigator.userAgent;
  const clave = crypto.randomUUID();
  const guardado = guardar([...leer(), {
    usuario,
    clave,
    fecha: new Date().toLocaleString("sv-SE", { timeZone: "America/Argentina/Buenos_Aires" }),
    problema,
    version: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    dispositivo: `${/iPhone|iPad/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : "PC"} — ${ua}`.slice(0, 400),
  }]);
  if (!guardado) return "error";
  await Promise.race([enviarReportesPendientes(), new Promise((r) => setTimeout(r, ESPERA_MS))]);
  return leer().some((r) => r.clave === clave) ? "guardado" : "enviado";
}
