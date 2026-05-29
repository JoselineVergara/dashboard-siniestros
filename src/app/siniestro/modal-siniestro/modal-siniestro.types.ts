// modal-siniestro.types.ts

import { NivelAlerta } from "../siniestros.types";


export interface Anomalia {
  id: string;
  descripcion: string;
  peso: number; // 0-100 — contribución al score
}

export interface ExplicabilidadIA {
  score_ia: number;
  nivel_alerta: NivelAlerta;
  anomalias: Anomalia[];
  resumen_motor: string;
}

export interface AseguradoDetalle {
  nombre: string;
  segmento: 'Premium' | 'Estándar' | 'Básico';
  antiguedad_anos: number;
  poliza: string;
  nro_siniestros_previos: number;
}

export interface VehiculoDetalle {
  marca: string;
  modelo: string;
  anio: number;
  placa: string;
  valor_asegurado: number;
}

export interface DocumentoSiniestro {
  id: string;
  nombre: string;
  estado: 'completo' | 'pendiente' | 'rechazado';
  fecha_recepcion: string | null;
}

export interface NodoRelacion {
  id: string;
  label: string;
  tipo: 'siniestro' | 'asegurado' | 'vehiculo' | 'proveedor' | 'taller';
}

export interface ArcoRelacion {
  origen: string;
  destino: string;
  descripcion: string;
}

export interface RedRelacional {
  nodos: NodoRelacion[];
  arcos: ArcoRelacion[];
}

export interface DetalleSiniestro {
  id_siniestro: string;
  fecha: string;
  descripcion_evento: string;
  monto_reclamado: number;
  monto_aprobado: number | null;
  ia: ExplicabilidadIA;
  asegurado: AseguradoDetalle;
  vehiculo: VehiculoDetalle;
  documentos: DocumentoSiniestro[];
  red: RedRelacional;
}