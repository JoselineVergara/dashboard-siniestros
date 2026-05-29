// siniestros.types.ts

export type NivelAlerta = 'bajo' | 'medio' | 'critico';

// ─── Interfaces del Backend (API Response) ───────────────────────────────

export interface ProveedorRanking {
    id_proveedor: string;
    total_alertas: number;
    monto_reclamado: number;
}

export interface AseguradoFrecuencia {
    id_asegurado: string;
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

export interface CasoPrioritarioBackend {
    id_siniestro: string;
    risk_score: number;
    risk_level: string; // Retorna "Rojo", "Amarillo", "Verde"
    monto_reclamado: number;
    id_proveedor: string;
    id_asegurado: string;
}

export interface DashboardSummary {
    total_siniestros: number;
    total_alertas_rojas: number;
    total_alertas_amarillas: number;
    total_alertas_verdes: number;
    porcentaje_sospechoso: number;
    monto_reclamado_total: number;
    monto_reclamado_sospechoso: number;
    top_proveedores_alertados: ProveedorRanking[];
    top_asegurados_frecuencia: AseguradoFrecuencia[];
    distribucion_por_tipo_fraude: DistribucionFraude[];
    distribucion_por_ciudad: DistribucionCiudad[];
    casos_prioritarios: CasoPrioritarioBackend[];
}

// ─── Interfaces del Frontend (Para la Tabla) ──────────────────────────────

export interface Siniestro {
    id: string;
    fecha: string; 
    vehiculo_placa: string;
    vehiculo_modelo: string;
    asegurado: string;
    monto_reclamado: number;
    score_ia: number;       
    nivel_alerta: NivelAlerta;
}

// ─── Utilidades y Mappers ─────────────────────────────────────────────────

/** Mapea los estados del backend a los tipos literales del frontend */
export function mapRiskLevel(backendLevel: string): NivelAlerta {
    if (backendLevel === 'Rojo') return 'critico';
    if (backendLevel === 'Amarillo') return 'medio';
    return 'bajo';
}

/** Transforma el objeto de la API a la estructura que espera tu tabla HTML */
export function mapCasoPrioritarioToSiniestro(caso: CasoPrioritarioBackend): Siniestro {
    return {
        id: caso.id_siniestro,
        fecha: new Date().toISOString(), // Fallback si el backend no envía fecha en el summary
        vehiculo_placa: 'No dispo.',     // Fallback temporal
        vehiculo_modelo: 'No dispo.',    // Fallback temporal
        asegurado: caso.id_asegurado,
        monto_reclamado: caso.monto_reclamado,
        score_ia: caso.risk_score,
        nivel_alerta: mapRiskLevel(caso.risk_level),
    };
}

export const NIVEL_ALERTA_META: Record<
    NivelAlerta,
    { label: string; badgeBg: string; badgeText: string; dotColor: string; order: number }
> = {
    critico: {
        label: 'Crítico',
        badgeBg: 'bg-red-100',
        badgeText: 'text-red-700',
        dotColor: 'bg-red-500',
        order: 0,
    },
    medio: {
        label: 'Medio',
        badgeBg: 'bg-amber-100',
        badgeText: 'text-amber-700',
        dotColor: 'bg-amber-400',
        order: 1,
    },
    bajo: {
        label: 'Bajo',
        badgeBg: 'bg-emerald-100',
        badgeText: 'text-emerald-700',
        dotColor: 'bg-emerald-500',
        order: 2,
    },
};