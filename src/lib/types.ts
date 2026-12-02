export type TipoEquipo =
  | "motocompresor"
  | "compresor"
  | "grupo_electrogeno"
  | "extraordinarios"
  | "vehiculos"
  | "maquinas_viales"
  | "secadores";

export type EstadoFirma = "pendiente" | "firmado";

export type EstadoSync =
  | "pendiente"
  | "subiendo_imagenes"
  | "imagenes_ok"
  | "sincronizado"
  | "error";

export type SiNo = "si" | "no" | null;

export type Nivel = "si" | "no" | "ok" | "mal" | "optimo" | "bajo" | "alto" | null;

export type OkMal = "ok" | "mal" | null;

export type SiNoOkMal = "si" | "no" | "ok" | "mal" | null;

export type OptimoBajoAlto = "optimo" | "bajo" | "alto" | null;

export type OkBajoAlto = "ok" | "bajo" | "alto" | null;

// Compresor: VSD = arranque por variador (sin conmutación estrella-triángulo).
export type TiempoYDelta = "ok" | "bajo" | "alto" | "vsd" | null;

export type OkNo = "ok" | "no" | null;

export type BajaAlta = "ok" | "baja" | "alta" | null;

export type FotoEstado = "ok" | "si" | "no" | null;

export type CategoriaFoto = "inicial" | "desarrollo" | "repuestos" | "final" | "falla" | "horometro";

export interface Cliente {
  id: string;
  nombre: string;
  telefono: string | null;
  direccion: string | null;
  creado_en: string;
  actualizado_en: string;
}

export interface InformeGeneral {
  id: string;
  numero_registro: number | null;
  cliente_id: string | null;
  cliente_nombre: string;
  cliente_telefono: string | null;
  cliente_direccion: string | null;
  modelo: string | null;
  numero_serie: string | null;
  tecnico_id: string | null;
  fecha_hora: string;
  tipo_equipo: TipoEquipo;
  observaciones: string | null;
  observaciones_ia: string | null;
  maquina_operativa: boolean | null;
  horas_trabajadas: number | null;
  repuestos_air_power: string | null;
  repuestos_cliente: string | null;
  requiere_cotizacion: boolean;
  cotizacion_notas: string | null;
  cotizacion_notas_ia: string | null;
  estado_firma: EstadoFirma;
  cerrado: boolean;
  firma_tecnico_url: string | null;
  firma_cliente_url: string | null;
  aclaracion_firma: string | null;
  firmado_en: string | null;
  creado_en: string;
  actualizado_en: string;
  sincronizado_en: string | null;
  estado_sync: EstadoSync;
  listo_para_enviar: boolean;
  error_sync: string | null;
  /** actualizado_en del servidor cuando se bajó esta copia (para detectar cambios de otra persona). */
  base_servidor_en?: string | null;
}

export interface ValoresBase {
  horometro: string | null;
  aceite_caja: OptimoBajoAlto;
  aceite_diferencial: OptimoBajoAlto;
  aceite_hidraulico: OptimoBajoAlto;
  aceite_convertidor: OptimoBajoAlto;
  kilometros: number | null;
  aceite_motor: Nivel;
  aceite_unidad: OkBajoAlto;
  refrig_radiador: Nivel;
  estado_bateria: OkMal | "no_tiene";
  conec_purga: SiNo;
  inst_electrica: OkMal;
  carroceria: OkMal;
  jabalina: SiNo;
  aislacion_suelo: SiNo;
  rpm_min: number | null;
  rpm_max: number | null;
  tension_linea: number | null;
  tension_gen_f1: number | null;
  tension_gen_f2: number | null;
  tension_gen_f3: number | null;
  cons_carga_f1: number | null;
  cons_carga_f2: number | null;
  cons_carga_f3: number | null;
  cons_descarga_f1: number | null;
  cons_descarga_f2: number | null;
  cons_descarga_f3: number | null;
  temp_ambiente: number | null;
  temp_refrigerante: number | null;
  pto_rocio: OptimoBajoAlto;
  presion_unidad_comp: number | null;
  presion_aceite_motor: Nivel;
  circuito_refr_m: OkMal;
  circuito_despresuriz: SiNo;
  circuito_arranque: OkMal;
  circuito_seguridad: OkMal;
  circuito_electr: OkMal;
  tiempo_y_delta: TiempoYDelta;
  diferencial: OkNo;
  perdida_aceite_motor: SiNo;
  perdida_refrigerante: SiNo;
  perdida_aire: SiNo;
  perdida_combustible: SiNo;
}

export type InformeMotocompresor = { informe_id: string } & Omit<
  ValoresBase,
  | "aceite_caja"
  | "aceite_diferencial"
  | "aceite_hidraulico"
  | "aceite_convertidor"
  | "kilometros"
  | "rpm_min"
  | "rpm_max"
  | "tension_linea"
  | "tension_gen_f1"
  | "tension_gen_f2"
  | "tension_gen_f3"
  | "cons_carga_f1"
  | "cons_carga_f2"
  | "cons_carga_f3"
  | "cons_descarga_f1"
  | "cons_descarga_f2"
   | "cons_descarga_f3"
   | "conec_purga"
   | "jabalina"
   | "presion_aceite_motor"
   | "circuito_refr_m"
  | "circuito_despresuriz"
  | "circuito_arranque"
  | "circuito_seguridad"
  | "circuito_electr"
  | "tiempo_y_delta"
  | "diferencial"
>;

export type InformeCompresor = { informe_id: string } & Omit<
  ValoresBase,
  | "aceite_caja"
  | "aceite_diferencial"
  | "aceite_hidraulico"
  | "aceite_convertidor"
  | "aceite_motor"
  | "refrig_radiador"
  | "estado_bateria"
   | "conec_purga"
   | "circuito_refr_m"
  | "carroceria"
  | "temp_refrigerante"
  | "rpm_min"
  | "rpm_max"
  | "tension_gen_f1"
  | "tension_gen_f2"
  | "tension_gen_f3"
  | "cons_carga_f1"
  | "cons_carga_f2"
  | "cons_carga_f3"
  | "cons_descarga_f1"
  | "cons_descarga_f2"
  | "cons_descarga_f3"
  | "perdida_refrigerante"
  | "perdida_aire"
  | "perdida_combustible"
  | "kilometros"
 >;

export type InformeVehiculos = { informe_id: string } & Omit<
  ValoresBase,
  | "aceite_unidad"
  | "conec_purga"
  | "jabalina"
  | "aislacion_suelo"
  | "rpm_min"
  | "rpm_max"
  | "tension_linea"
  | "tension_gen_f1"
  | "tension_gen_f2"
  | "tension_gen_f3"
  | "cons_carga_f1"
  | "cons_carga_f2"
  | "cons_carga_f3"
  | "cons_descarga_f1"
  | "cons_descarga_f2"
  | "cons_descarga_f3"
  | "presion_unidad_comp"
  | "presion_aceite_motor"
  | "circuito_refr_m"
  | "circuito_despresuriz"
  | "circuito_arranque"
  | "circuito_seguridad"
  | "circuito_electr"
  | "tiempo_y_delta"
  | "diferencial"
>;

export type InformeSecadores = { informe_id: string } & Omit<
  ValoresBase,
  | "aceite_caja"
  | "aceite_diferencial"
  | "aceite_hidraulico"
  | "aceite_convertidor"
  | "kilometros"
  | "aceite_motor"
  | "aceite_unidad"
  | "refrig_radiador"
  | "estado_bateria"
  | "rpm_min"
  | "rpm_max"
  | "tension_gen_f1"
  | "tension_gen_f2"
  | "tension_gen_f3"
  | "cons_carga_f1"
  | "cons_carga_f2"
  | "cons_carga_f3"
  | "cons_descarga_f1"
  | "cons_descarga_f2"
  | "cons_descarga_f3"
  | "temp_refrigerante"
  | "presion_unidad_comp"
  | "presion_aceite_motor"
  | "circuito_refr_m"
  | "circuito_despresuriz"
  | "circuito_arranque"
  | "tiempo_y_delta"
  | "diferencial"
  | "perdida_aceite_motor"
  | "perdida_combustible"
>;

export interface InformeGrupoElectrogeno {
  informe_id: string;
  ge_motor_detenido_horometro: string | null;
  ge_motor_detenido_aceite_motor: Nivel;
  ge_motor_detenido_agua_radiador: Nivel;
  ge_motor_detenido_restriccion_aire: SiNo;
  ge_motor_detenido_tension_correas: OkMal;
  ge_motor_detenido_estado_baterias: OkMal;
  ge_motor_detenido_inst_electrica: OkMal;
  ge_motor_detenido_cableado_distrib: OkMal;
  ge_motor_detenido_cubo_ventilador: OkMal;
  ge_motor_detenido_ajuste_motor: SiNo;
  ge_motor_detenido_union_tubo_aire: OkMal;
  ge_motor_detenido_lineas_combustible: OkMal;
  ge_funcionamiento_sistema_arranque: OkMal;
  ge_funcionamiento_mangueras: OkMal;
  ge_funcionamiento_presion_aceite: OkBajoAlto;
  ge_funcionamiento_temp_agua: OptimoBajoAlto;
  ge_funcionamiento_diferencial_temp: OptimoBajoAlto;
  ge_funcionamiento_vibraciones: SiNo;
  ge_funcionamiento_antivibratorios: OkMal;
  ge_funcionamiento_llave_termomagnetica: OkMal;
  ge_funcionamiento_carga_alternador: OkMal;
  ge_funcionamiento_llave_transferencia: SiNo;
  ge_funcionamiento_rpm_max: OptimoBajoAlto;
  ge_funcionamiento_circ_seguridad: OkMal;
  ge_funcionamiento_ventilacion_aire: OkMal;
  ge_funcionamiento_perdidas_aceite: SiNo;
  ge_funcionamiento_perdidas_combustible: SiNo;
  ge_funcionamiento_restriccion_escape: SiNo;
  ge_funcionamiento_restriccion_aire: SiNo;
  ge_funcionamiento_frecuencia: OptimoBajoAlto;
  ge_funcionamiento_tension_linea: OptimoBajoAlto;
  ge_funcionamiento_amperaje_f1: number | null;
  ge_funcionamiento_amperaje_f2: number | null;
  ge_funcionamiento_amperaje_f3: number | null;
  ge_funcionamiento_tension_linea_carga: BajaAlta;
  ge_funcionamiento_temp_ambiente: number | null;
  ge_funcionamiento_temp_refrigerante: number | null;
  ge_funcionamiento_inspeccion_bateria: OkMal;
  ge_funcionamiento_accion_electrico: SiNo;
}

export type TipoArchivo = "foto" | "firma_tecnico" | "firma_cliente";

export interface ArchivoLocal {
  id: string;
  informe_id: string;
  tipo: TipoArchivo;
  categoria: CategoriaFoto | null;
  url: string | null;
  estado_sync: "pendiente" | "subiendo" | "sincronizado" | "error";
  creado_en: string;
}

/** Foto ya subida al servidor que el usuario eliminó en la app. */
export interface ArchivoEliminado {
  id: string;
  informe_id: string;
  url: string;
  categoria: CategoriaFoto | null;
}

export interface BlobArchivo {
  id: string;
  blob: Blob;
  /** Respaldo para navegadores que no guardan Blobs (Safari en modo privado). */
  datos?: ArrayBuffer;
  tipo?: string;
}
