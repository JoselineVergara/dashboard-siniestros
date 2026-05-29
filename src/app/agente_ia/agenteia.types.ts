// agenteia.types.ts

export type RolMensaje = 'user' | 'agent';

export interface Mensaje {
  id: string;
  rol: RolMensaje;
  texto: string;
  timestamp: Date;
  cargando?: boolean; // true mientras el agente está "pensando"
}

export interface ConsultaSugerida {
  id: string;
  texto: string;
}

export interface CategoriaConsultas {
  id: string;
  titulo: string;
  icono: string; // SVG path o emoji
  consultas: ConsultaSugerida[];
}

export interface EstadoAgente {
  mensajes: Mensaje[];
  cargando: boolean;
  error: string | null;
}

export const ESTADO_INICIAL: EstadoAgente = {
  mensajes: [
    {
      id: 'msg-bienvenida',
      rol: 'agent',
      texto:
        '¡Hola! Soy el **Agente IA Antifraude** de Sentinel. Estoy listo para ayudarte a analizar patrones de riesgo, identificar siniestros sospechosos y generar reportes ejecutivos.\n\n' +
        'Puedes escribir tu consulta directamente o usar las **pruebas de fuego** del panel izquierdo para comenzar. ¿En qué te puedo asistir hoy?',
      timestamp: new Date(),
    },
  ],
  cargando: false,
  error: null,
};

export const CATEGORIAS_CONSULTAS: CategoriaConsultas[] = [
  {
    id: 'metricas',
    titulo: 'Métricas Globales',
    icono: 'chart-bar',
    consultas: [
      { id: 'mg-1', texto: '¿Cuáles son los 10 siniestros con mayor riesgo?' },
      { id: 'mg-2', texto: '¿Qué proveedores concentran más alertas?' },
      { id: 'mg-3', texto: '¿Qué ciudades presentan mayor concentración de alertas?' },
    ],
  },
  {
    id: 'patrones',
    titulo: 'Análisis de Patrones',
    icono: 'search',
    consultas: [
      { id: 'ap-1', texto: '¿Qué patrones se repiten en los reclamos sospechosos?' },
      { id: 'ap-2', texto: '¿Qué ramos tienen mayor porcentaje de casos sospechosos?' },
    ],
  },
  {
    id: 'reportes',
    titulo: 'Reportes',
    icono: 'document',
    consultas: [
      { id: 'rp-1', texto: 'Genera un resumen ejecutivo de los casos críticos' },
      { id: 'rp-2', texto: 'Recomienda qué casos debería revisar primero el analista' },
    ],
  },
];