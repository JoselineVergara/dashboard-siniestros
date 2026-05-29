import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { ModalCargaCsvComponent } from '../../siniestro/modal-carga-csv/modal-carga-csv.component';

@Component({
  selector: 'app-shell-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ModalCargaCsvComponent], // 👈
  templateUrl: './shell-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellLayoutComponent {
  constructor(private readonly router: Router) {}

  readonly mostrarModalCsv = signal(false);

  onArchivoSubido(file: File): void {
    console.log('[Shell] Archivo recibido:', file.name);
    this.mostrarModalCsv.set(false);
  }

  isActive(path: string): boolean {
    return this.router.url === path || this.router.url.startsWith(path + '/');
  }
}