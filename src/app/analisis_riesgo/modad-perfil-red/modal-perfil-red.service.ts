import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PerfilRedEntidad } from './modal-perfil-red.types';
import { TipoEntidad } from '../analisis-riesgo.types';

@Injectable({ providedIn: 'root' })
export class ModalPerfilRedService {
  private readonly http = inject(HttpClient);

  getPerfilEntidad(id: string, tipo: TipoEntidad): Observable<PerfilRedEntidad> {
    return this.http.get<PerfilRedEntidad>(
      `/api/perfil-red/${tipo}/${encodeURIComponent(id)}`
    );
  }
}