export interface ProveedorRanking {
  id_proveedor: string;
  nombre?: string;
  total_alertas: number;
}

export interface AseguradoRanking {
  id_asegurado: string;
  nombre: string;
  total_siniestros: number;
}

export interface DistribucionFraude {
  tipo_fraude: string;
  total: number;
}

export interface DistribucionCiudad {
  ciudad: string;
  total: number;
}

export interface AnalisisRiesgoData {
  top_proveedores: ProveedorRanking[];
  top_asegurados: AseguradoRanking[];
  distribucion_fraude: DistribucionFraude[];
  distribucion_ciudad: DistribucionCiudad[];
}

export type TipoEntidad = 'proveedor' | 'asegurado';