import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  signal,
} from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SiniestrosService } from './siniestros.service';
import {
  Siniestro,
  NivelAlerta,
  NIVEL_ALERTA_META,
  DashboardSummary,
  ProveedorRanking,
  DistribucionFraude,
  DistribucionCiudad
} from './siniestros.types';
import { ModalSiniestroComponent } from './modal-siniestro/modal-siniestro.component';

type SortField = 'score_ia' | 'fecha' | 'monto_reclamado';
type SortDir = 'asc' | 'desc';

interface FiltroOpcion {
  val: NivelAlerta | 'todos';
  label: string;
}

@Component({
  selector: 'app-siniestros',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe, RouterLink, RouterLinkActive, ModalSiniestroComponent],
  templateUrl: './siniestros.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiniestrosComponent implements OnInit {
  readonly nivelMeta = NIVEL_ALERTA_META;
  readonly siniestroSeleccionadoId = signal<string | null>(null);

  readonly filterOpciones: FiltroOpcion[] = [
    { val: 'todos',   label: 'Todos'   },
    { val: 'critico', label: 'Crítico' },
    { val: 'medio',   label: 'Medio'   },
    { val: 'bajo',    label: 'Bajo'    },
  ];

  private readonly _all = signal<Siniestro[]>([]);
  readonly loading = signal<boolean>(false);

  readonly searchTerm = signal('');
  readonly filterNivel = signal<NivelAlerta | 'todos'>('todos');
  readonly sortField = signal<SortField>('score_ia');
  readonly sortDir = signal<SortDir>('desc');

  // --- SEÑALES CONECTADAS AL BACKEND ---
  readonly summary = signal<DashboardSummary | null>(null);
  readonly topProveedores = signal<ProveedorRanking[]>([]);
  readonly distribucionFraude = signal<DistribucionFraude[]>([]);
  readonly distribucionCiudad = signal<DistribucionCiudad[]>([]);

  // KPIs calculados directamente desde la respuesta global del backend
  readonly totalCasos = computed(() => this.summary()?.total_siniestros || 0);
  readonly casosCriticos = computed(() => this.summary()?.total_alertas_rojas || 0);
  readonly ahorroEstimado = computed(() => this.summary()?.monto_reclamado_sospechoso || 0);

  // Auxiliares para calcular los anchos de las barras en el HTML
  readonly maxFraudes = computed(() => {
    const arr = this.distribucionFraude();
    return arr.length ? Math.max(...arr.map(f => f.total)) : 1;
  });
  readonly maxCiudades = computed(() => {
    const arr = this.distribucionCiudad();
    return arr.length ? Math.max(...arr.map(c => c.total)) : 1;
  });

  readonly rows = computed<Siniestro[]>(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const nivel = this.filterNivel();
    const field = this.sortField();
    const dir = this.sortDir();

    let list = this._all();

    if (term) {
      list = list.filter(
        (s) =>
          s.id.toLowerCase().includes(term) ||
          s.vehiculo_placa.toLowerCase().includes(term) ||
          s.asegurado.toLowerCase().includes(term) ||
          s.vehiculo_modelo.toLowerCase().includes(term),
      );
    }

    if (nivel !== 'todos') {
      list = list.filter((s) => s.nivel_alerta === nivel);
    }

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (field === 'score_ia') cmp = a.score_ia - b.score_ia;
      else if (field === 'monto_reclamado') cmp = a.monto_reclamado - b.monto_reclamado;
      else cmp = a.fecha.localeCompare(b.fecha);
      return dir === 'asc' ? cmp : -cmp;
    });
  });

  constructor(
    private readonly svc: SiniestrosService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    // 1. Nos suscribimos a las señales de la tabla
    this.svc.siniestros$.subscribe((list) => this._all.set(list));
    this.svc.loading$.subscribe((v) => this.loading.set(v));

    // 2. Nos suscribimos a la metadata global para llenar gráficos y KPIs
    this.svc.dashboardSummary$.subscribe((res) => {
      if (res) {
        this.summary.set(res);
        this.topProveedores.set(res.top_proveedores_alertados || []);
        this.distribucionFraude.set(res.distribucion_por_tipo_fraude || []);
        this.distribucionCiudad.set(res.distribucion_por_ciudad || []);
      }
    });

    // 3. Disparamos la petición al backend al cargar la vista
    this.svc.getDashboardData().subscribe();
  }

  abrirModal(id: string): void {
    this.siniestroSeleccionadoId.set(id);
    document.body.style.overflow = 'hidden';
  }

  cerrarModal(): void {
    this.siniestroSeleccionadoId.set(null);
    document.body.style.overflow = 'auto';
  }

  setSort(field: SortField): void {
    if (this.sortField() === field) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDir.set('desc');
    }
  }

  sortIcon(field: SortField): string {
    if (this.sortField() !== field) return '↕';
    return this.sortDir() === 'asc' ? '↑' : '↓';
  }

  onCsvUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;
    console.log('[SiniestrosComponent] CSV selected:', file.name);
    // Aquí iría tu llamada al endpoint de carga (ej. this.svc.subirCsv(file))
    input.value = '';
  }

  trackById(_: number, s: Siniestro): string {
    return s.id;
  }
}