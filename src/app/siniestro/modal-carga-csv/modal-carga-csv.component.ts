import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Output,
  ViewChild,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal-carga-csv',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal-carga-csv.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalCargaCsvComponent {
  @Output() cerrar        = new EventEmitter<void>();
  @Output() archivoSubido = new EventEmitter<File>();

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  readonly archivoSeleccionado = signal<File | null>(null);
  readonly isDragging          = signal(false);
  readonly isUploading         = signal(false);

  readonly puedeSubir = computed(
    () => !!this.archivoSeleccionado() && !this.isUploading()
  );

  readonly tamanioFormateado = computed(() => {
    const f = this.archivoSeleccionado();
    if (!f) return '';
    if (f.size >= 1_048_576) return `${(f.size / 1_048_576).toFixed(1)} MB`;
    return `${Math.round(f.size / 1_024)} KB`;
  });

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).id === 'csv-modal-overlay') {
      this.cerrarModal();
    }
  }

  cerrarModal(): void {
    if (this.isUploading()) return;
    this.cerrar.emit();
  }

  abrirSelector(): void {
    if (this.isUploading()) return;
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (file) this.setArchivo(file);
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    const file = event.dataTransfer?.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Solo se permiten archivos .CSV');
      return;
    }
    this.setArchivo(file);
  }

  removerArchivo(event: Event): void {
    event.stopPropagation();
    this.archivoSeleccionado.set(null);
  }

  procesarArchivo(): void {
    const file = this.archivoSeleccionado();
    if (!file || this.isUploading()) return;

    this.isUploading.set(true);

    // Simula la latencia de envío al backend (1.5 s)
    setTimeout(() => {
      this.archivoSubido.emit(file);
      this.isUploading.set(false);
      this.cerrar.emit();
    }, 1500);
  }

  private setArchivo(file: File): void {
    this.archivoSeleccionado.set(file);
  }
}