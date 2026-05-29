import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  signal,
  inject,
} from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { TipoEntidad } from '../analisis-riesgo.types';
import { ModalPerfilRedService } from './modal-perfil-red.service';
import { CasoInvolucrado, PerfilRedEntidad } from './modal-perfil-red.types';


@Component({
  selector: 'app-modal-perfil-red',
  standalone: true,
  imports: [CommonModule, CurrencyPipe],
  templateUrl: './modal-perfil-red.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalPerfilRedComponent implements OnChanges {
  @Input({ required: true }) entidadId!: string;
  @Input({ required: true }) tipoEntidad!: TipoEntidad;
  @Output() cerrar = new EventEmitter<void>();

  private readonly svc = inject(ModalPerfilRedService);

  readonly perfil = signal<PerfilRedEntidad | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnChanges(): void {
    if (!this.entidadId) return;
    this.loading.set(true);
    this.error.set(null);
    this.perfil.set(null);

    this.svc.getPerfilEntidad(this.entidadId, this.tipoEntidad).subscribe({
      next: (data) => {
        this.perfil.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el perfil. Intenta de nuevo.');
        this.loading.set(false);
      },
    });
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).id === 'modal-overlay') {
      this.cerrar.emit();
    }
  }

  nivelColor(nivel: CasoInvolucrado['nivel_alerta']): string {
    return {
      critico: 'bg-red-500',
      medio:   'bg-amber-400',
      bajo:    'bg-emerald-500',
    }[nivel];
  }

  tipoLabel(): string {
    return this.tipoEntidad === 'proveedor' ? 'Proveedor' : 'Asegurado';
  }
}