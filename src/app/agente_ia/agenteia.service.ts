// agenteia.service.ts

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, from } from 'rxjs';
import { tap, finalize } from 'rxjs/operators';
import {
  EstadoAgente,
  Mensaje,
  ESTADO_INICIAL,
  CATEGORIAS_CONSULTAS,
  CategoriaConsultas,
} from './agenteia.types';

@Injectable({ providedIn: 'root' })
export class AgenteIAService {
  private readonly _estado$ = new BehaviorSubject<EstadoAgente>({
    ...ESTADO_INICIAL,
    mensajes: [...ESTADO_INICIAL.mensajes],
  });

  readonly estado$: Observable<EstadoAgente> = this._estado$.asObservable();
  readonly categorias: CategoriaConsultas[] = CATEGORIAS_CONSULTAS;

  // ── Getters de estado ──────────────────────────────────────────────────────

  get estadoActual(): EstadoAgente {
    return this._estado$.getValue();
  }

  // ── Enviar mensaje al agente ───────────────────────────────────────────────

  /**
   * Agrega el mensaje del usuario, crea un placeholder de carga para el agente
   * y lanza la llamada a la API de Anthropic.
   */
  enviarMensaje(texto: string): Observable<Mensaje> {
    const textoLimpio = texto.trim();
    if (!textoLimpio) throw new Error('El mensaje no puede estar vacío');

    // 1. Agregar mensaje del usuario
    const msgUsuario: Mensaje = {
      id: `msg-user-${Date.now()}`,
      rol: 'user',
      texto: textoLimpio,
      timestamp: new Date(),
    };

    // 2. Placeholder del agente (estado cargando)
    const msgAgentePlaceholder: Mensaje = {
      id: `msg-agent-${Date.now()}`,
      rol: 'agent',
      texto: '',
      timestamp: new Date(),
      cargando: true,
    };

    this._actualizarEstado({
      cargando: true,
      error: null,
      mensajes: [...this.estadoActual.mensajes, msgUsuario, msgAgentePlaceholder],
    });

    // 3. Llamada a la API
    return from(this._llamarAPI(textoLimpio, msgAgentePlaceholder.id)).pipe(
      finalize(() => this._actualizarEstado({ cargando: false })),
    );
  }

  limpiarChat(): void {
    this._actualizarEstado({
      ...ESTADO_INICIAL,
      mensajes: [{ ...ESTADO_INICIAL.mensajes[0], timestamp: new Date() }],
      cargando: false,
      error: null,
    });
  }

  // ── Privados ───────────────────────────────────────────────────────────────

  private _actualizarEstado(partial: Partial<EstadoAgente>): void {
    this._estado$.next({ ...this.estadoActual, ...partial });
  }

  private _reemplazarMensaje(id: string, cambios: Partial<Mensaje>): void {
    const mensajes = this.estadoActual.mensajes.map((m) =>
      m.id === id ? { ...m, ...cambios } : m,
    );
    this._actualizarEstado({ mensajes });
  }

  private async _llamarAPI(pregunta: string, placeholderId: string): Promise<Mensaje> {
    const systemPrompt = `Eres el Agente IA Antifraude de Sentinel, una plataforma SaaS de detección de fraude en seguros vehiculares.
Tu rol es analizar patrones de riesgo, identificar siniestros sospechosos y asistir al analista humano.
IMPORTANTE: Generas alertas explicables y patrones sugeridos. No emites acusaciones automatizadas.
Siempre presenta tus respuestas de forma estructurada, usando listas cuando sea apropiado.
Responde en español con un tono profesional y objetivo.`;

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: systemPrompt,
          messages: [{ role: 'user', content: pregunta }],
        }),
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);

      const data = await response.json();
      const textoRespuesta =
        data.content?.find((b: { type: string }) => b.type === 'text')?.text ??
        'No se pudo obtener una respuesta.';

      const msgFinal: Mensaje = {
        id: placeholderId,
        rol: 'agent',
        texto: textoRespuesta,
        timestamp: new Date(),
        cargando: false,
      };

      this._reemplazarMensaje(placeholderId, { texto: textoRespuesta, cargando: false });
      return msgFinal;
    } catch (err: unknown) {
      const errorMsg = 'Ocurrió un error al conectar con el Agente IA. Intenta nuevamente.';
      this._reemplazarMensaje(placeholderId, { texto: errorMsg, cargando: false });
      this._actualizarEstado({ error: errorMsg });
      throw err;
    }
  }
}