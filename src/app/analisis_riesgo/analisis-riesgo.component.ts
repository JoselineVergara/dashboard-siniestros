import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  signal,
  inject,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  AnalisisRiesgoData,
  ProveedorRanking,
  AseguradoRanking,
  TipoEntidad,
} from './analisis-riesgo.types';
import { ModalPerfilRedComponent } from './modad-perfil-red/modal-perfil-red.component';

@Component({
  selector: 'app-analisis-riesgo',
  standalone: true,
  imports: [CommonModule, ModalPerfilRedComponent],
  templateUrl: './analisis-riesgo.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalisisRiesgoComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly data = signal<AnalisisRiesgoData | null>(null);

  // Modal state
  readonly entidadSeleccionadaId = signal<string | null>(null);
  readonly entidadSeleccionadaTipo = signal<TipoEntidad>('proveedor');

  readonly topProveedores = computed(() => this.data()?.top_proveedores ?? []);
  readonly topAsegurados = computed(() => this.data()?.top_asegurados ?? []);
  readonly distribucionFraude = computed(() => this.data()?.distribucion_fraude ?? []);
  readonly distribucionCiudad = computed(() => this.data()?.distribucion_ciudad ?? []);

  readonly maxFraudes = computed(() => {
    const arr = this.distribucionFraude();
    return arr.length ? Math.max(...arr.map(f => f.total)) : 1;
  });
  readonly maxCiudades = computed(() => {
    const arr = this.distribucionCiudad();
    return arr.length ? Math.max(...arr.map(c => c.total)) : 1;
  });

  ngOnInit(): void {
    const resolved = this.route.snapshot.data['data'] as AnalisisRiesgoData;
    this.data.set(resolved);
  }

  abrirPerfil(id: string, tipo: TipoEntidad): void {
    this.entidadSeleccionadaId.set(id);
    this.entidadSeleccionadaTipo.set(tipo);
    document.body.style.overflow = 'hidden';
  }

  cerrarPerfil(): void {
    this.entidadSeleccionadaId.set(null);
    document.body.style.overflow = 'auto';
  }
}