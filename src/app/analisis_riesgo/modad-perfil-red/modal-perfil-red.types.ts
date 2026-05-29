import { TipoEntidad } from "../analisis-riesgo.types";

export interface CasoInvolucrado {
  id_siniestro: string;
  monto_reclamado: number;
  nivel_alerta: 'critico' | 'medio' | 'bajo';
}

export interface HallazgoIA {
  descripcion: string;
}

export interface PerfilRedEntidad {
  id: string;
  nombre: string;
  tipo: TipoEntidad;
  total_siniestros: number;
  nodos_conectados: number;
  hallazgos_ia: HallazgoIA[];
  casos_involucrados: CasoInvolucrado[];
}