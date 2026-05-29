import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { AnalisisRiesgoData } from './analisis-riesgo.types';

@Injectable({ providedIn: 'root' })
export class AnalisisRiesgoService {
  private readonly http = inject(HttpClient);

  // Reemplaza con tu endpoint real
  getAnalisisRiesgoData(): Observable<AnalisisRiesgoData> {
    return this.http.get<AnalisisRiesgoData>('/api/analisis-riesgo');

    // Mock para desarrollo:
    // return of({
    //   top_proveedores: [
    //     { id_proveedor: 'PROV-0042', nombre: 'Talleres Rápidos S.A.', total_alertas: 8 },
    //     { id_proveedor: 'PROV-0017', nombre: 'Auto Fix Express', total_alertas: 5 },
    //   ],
    //   top_asegurados: [
    //     { id_asegurado: 'ASG-1092', nombre: 'Carlos Mendez', total_siniestros: 4 },
    //   ],
    //   distribucion_fraude: [
    //     { tipo_fraude: 'Siniestro Simulado', total: 24 },
    //     { tipo_fraude: 'Sobrevaloración de Daños', total: 18 },
    //   ],
    //   distribucion_ciudad: [
    //     { ciudad: 'Quito', total: 31 },
    //     { ciudad: 'Guayaquil', total: 22 },
    //   ],
    // });
  }
}