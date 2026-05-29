import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { DetalleSiniestro, DocumentoSiniestro } from './modal-siniestro.types';
import { NIVEL_ALERTA_META, NivelAlerta } from '../siniestros.types';

export function mockDetalle(idSiniestro: string, score: number): DetalleSiniestro {
  const nivel: NivelAlerta =
    score >= 75 ? 'critico' : score >= 40 ? 'medio' : 'bajo';

  return {
    id_siniestro: idSiniestro,
    fecha: '2024-11-18',
    descripcion_evento:
      'Colisión frontal en vía urbana. El conductor reporta pérdida de control del vehículo debido a falla de frenos. Testigos presentes no confirmados. El siniestro ocurrió en zona con alta frecuencia de reportes similares.',
    monto_reclamado: 18450,
    monto_aprobado: null,
    ia: {
      score_ia: score,
      nivel_alerta: nivel,
      resumen_motor:
        'El motor de explicabilidad detectó 3 anomalías estadísticas de alta significancia. El patrón de recurrencia geográfica y la coincidencia del proveedor con casos previos elevan considerablemente el score de riesgo.',
      anomalias: [
        { id: 'a1', descripcion: 'Reincidencia de placa en siniestros (2 en 6 días)', peso: 38 },
        { id: 'a2', descripcion: 'Proveedor con concentración de alertas > 35%', peso: 31 },
        { id: 'a3', descripcion: 'Monto reclamado 2.4σ por encima de la media del segmento', peso: 19 },
        { id: 'a4', descripcion: 'Zona geográfica de alta siniestralidad recurrente', peso: 12 },
      ],
    },
    asegurado: {
      nombre: 'Rodrigo Martínez Salas',
      segmento: 'Premium',
      antiguedad_anos: 3,
      poliza: 'POL-2021-04432',
      nro_siniestros_previos: 2,
    },
    vehiculo: {
      marca: 'Toyota',
      modelo: 'Hilux 2022',
      anio: 2022,
      placa: 'BRC-7820',
      valor_asegurado: 42000,
    },
    documentos: [
      { id: 'd1', nombre: 'Denuncia policial',       estado: 'completo',  fecha_recepcion: '2024-11-18' },
      { id: 'd2', nombre: 'Peritaje de daños',        estado: 'completo',  fecha_recepcion: '2024-11-20' },
      { id: 'd3', nombre: 'Factura del taller',       estado: 'pendiente', fecha_recepcion: null },
      { id: 'd4', nombre: 'Declaración del asegurado',estado: 'completo',  fecha_recepcion: '2024-11-19' },
      { id: 'd5', nombre: 'Fotos del siniestro',      estado: 'rechazado', fecha_recepcion: '2024-11-18' },
      { id: 'd6', nombre: 'Informe médico (heridos)', estado: 'pendiente', fecha_recepcion: null },
    ],
    red: {
      nodos: [
        { id: 'n1', label: idSiniestro,            tipo: 'siniestro'  },
        { id: 'n2', label: 'R. Martínez Salas',    tipo: 'asegurado'  },
        { id: 'n3', label: 'Toyota Hilux BRC-7820', tipo: 'vehiculo'   },
        { id: 'n4', label: 'Talleres Velasco S.A.', tipo: 'proveedor'  },
        { id: 'n5', label: 'SIN-2024-08795',        tipo: 'siniestro'  },
      ],
      arcos: [
        { origen: 'n1', destino: 'n2', descripcion: 'asegurado' },
        { origen: 'n1', destino: 'n3', descripcion: 'vehículo'  },
        { origen: 'n1', destino: 'n4', descripcion: 'taller'    },
        { origen: 'n2', destino: 'n5', descripcion: 'siniestro previo' },
        { origen: 'n3', destino: 'n5', descripcion: 'misma placa'      },
      ],
    },
  };
}

@Component({
  selector: 'app-modal-siniestro',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  templateUrl: './modal-siniestro.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalSiniestroComponent implements OnChanges {
  @Input() siniestroId: string | null = null;
  @Input() scoreIa: number = 0;

  @Output() cerrar = new EventEmitter<void>();

  readonly nivelMeta = NIVEL_ALERTA_META;

  detalle: DetalleSiniestro | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['siniestroId']) {
      this.detalle =
        this.siniestroId
          ? mockDetalle(this.siniestroId, this.scoreIa)
          : null;
    }
  }

  get visible(): boolean {
    return this.siniestroId !== null;
  }
  
  get cantidadCompletos(): number {
    if (!this.detalle) return 0;
    return this.detalle.documentos.filter(d => d.estado === 'completo').length;
  }

  cerrarModal(): void {
    this.cerrar.emit();
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).id === 'modal-overlay') {
      this.cerrarModal();
    }
  }

  docEstadoClasses(estado: DocumentoSiniestro['estado']): string {
    const map: Record<DocumentoSiniestro['estado'], string> = {
      completo:  'bg-emerald-50 text-emerald-700',
      pendiente: 'bg-amber-50   text-amber-700',
      rechazado: 'bg-red-50     text-red-700',
    };
    return map[estado];
  }

  docEstadoLabel(estado: DocumentoSiniestro['estado']): string {
    const map: Record<DocumentoSiniestro['estado'], string> = {
      completo:  'Recibido',
      pendiente: 'Pendiente',
      rechazado: 'Rechazado',
    };
    return map[estado];
  }

  bannerBg(nivel: NivelAlerta): string {
    const map: Record<NivelAlerta, string> = {
      critico: 'bg-red-50   border-red-200',
      medio:   'bg-amber-50 border-amber-200',
      bajo:    'bg-emerald-50 border-emerald-200',
    };
    return map[nivel];
  }

  trackById(_: number, item: { id: string }): string {
    return item.id;
  }
}