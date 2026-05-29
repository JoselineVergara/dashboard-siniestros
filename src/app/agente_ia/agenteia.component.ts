// agenteia.component.ts

import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AgenteIAService } from './agenteia.service';
import {
  CategoriaConsultas,
  EstadoAgente,
  Mensaje,
} from './agenteia.types';

@Component({
  selector: 'app-agente-ia',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './agenteia.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgenteIAComponent implements OnInit, OnDestroy, AfterViewChecked {

  @ViewChild('mensajesContainer') mensajesContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('inputMensaje') inputMensaje!: ElementRef<HTMLTextAreaElement>;

  // ── Estado reactivo ────────────────────────────────────────────────────────
  estado!: EstadoAgente;
  categorias!: CategoriaConsultas[];

  // ── UI local ───────────────────────────────────────────────────────────────
  readonly textoInput = signal('');
  readonly categoriaExpandida = signal<string | null>('metricas'); // primera abierta por defecto
  private _debeScrollear = false;
  private readonly _destroy$ = new Subject<void>();

  get puedeEnviar(): boolean {
    return this.textoInput().trim().length > 0 && !this.estado.cargando;
  }

  constructor(
    private readonly svc: AgenteIAService,
    private readonly route: ActivatedRoute,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    // Suscribirse al estado del servicio
    this.svc.estado$
      .pipe(takeUntil(this._destroy$))
      .subscribe((estado) => {
        this.estado = estado;
        this._debeScrollear = true;
        this.cdr.markForCheck();
      });

    // Categorías ya vienen del resolver
    this.categorias = this.route.snapshot.data['categorias'] ?? this.svc.categorias;
  }

  ngAfterViewChecked(): void {
    if (this._debeScrollear) {
      this._scrollAlFinal();
      this._debeScrollear = false;
    }
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  // ── Acciones del chat ──────────────────────────────────────────────────────

  enviarMensaje(texto: string = this.textoInput()): void {
    const textoLimpio = texto.trim();
    if (!textoLimpio || this.estado.cargando) return;

    this.textoInput.set('');
    this._ajustarAlturaTextarea();

    this.svc.enviarMensaje(textoLimpio)
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        error: (err) => console.error('[AgenteIAComponent] Error:', err),
      });
  }

  inyectarConsulta(texto: string): void {
    this.textoInput.set(texto);
    this.inputMensaje?.nativeElement.focus();
  }

  limpiarChat(): void {
    this.svc.limpiarChat();
  }

  toggleCategoria(id: string): void {
    this.categoriaExpandida.update((actual) => (actual === id ? null : id));
  }

  esCategoriaExpandida(id: string): boolean {
    return this.categoriaExpandida() === id;
  }

  // ── Teclado ────────────────────────────────────────────────────────────────

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.enviarMensaje();
    }
  }

  onInputChange(event: Event): void {
    const val = (event.target as HTMLTextAreaElement).value;
    this.textoInput.set(val);
    this._ajustarAlturaTextarea();
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  trackById(_: number, m: Mensaje): string {
    return m.id;
  }

  trackByCatId(_: number, c: CategoriaConsultas): string {
    return c.id;
  }

  /** Convierte **texto** en <strong>texto</strong> y saltos de línea en <br> */
  formatearTexto(texto: string): string {
    return texto
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  private _scrollAlFinal(): void {
    const el = this.mensajesContainer?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }

  private _ajustarAlturaTextarea(): void {
    const el = this.inputMensaje?.nativeElement;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }
}