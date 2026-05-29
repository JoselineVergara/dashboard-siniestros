// siniestros.service.ts

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment'; // Ajusta la ruta a tu env
import { 
    DashboardSummary, 
    Siniestro, 
    mapCasoPrioritarioToSiniestro 
} from './siniestros.types';

@Injectable({
    providedIn: 'root',
})
export class SiniestrosService {
    
    // Almacenamos el resumen global del dashboard
    private _dashboardSummary = new BehaviorSubject<DashboardSummary | null>(null);
    
    // Almacenamos la lista mapeada para la tabla de siniestros
    private _siniestros = new BehaviorSubject<Siniestro[]>([]);
    
    private _loading = new BehaviorSubject<boolean>(false);

    constructor(private _httpClient: HttpClient) {}

    // ─── Observables ──────────────────────────────────────────────────────────

    get dashboardSummary$(): Observable<DashboardSummary | null> {
        return this._dashboardSummary.asObservable();
    }

    get siniestros$(): Observable<Siniestro[]> {
        return this._siniestros.asObservable();
    }

    get loading$(): Observable<boolean> {
        return this._loading.asObservable();
    }

    // ─── Métodos HTTP ─────────────────────────────────────────────────────────

    /**
     * Obtiene la foto panorámica del dashboard desde FastAPI.
     * Calcula scores faltantes y retorna KPIs + Casos Prioritarios.
     */
    getDashboardData(): Observable<DashboardSummary> {
        this._loading.next(true);

        return this._httpClient
            .get<DashboardSummary>(`${environment.URL_BASE_API_V1_CORE}/dashboard/summary`)
            .pipe(
                tap({
                    next: (response) => {
                        // 1. Guardamos la metadata global (KPIs, Gráficos)
                        this._dashboardSummary.next(response);

                        // 2. Mapeamos la lista de casos a la interfaz de la tabla y guardamos
                        const siniestrosMapeados = response.casos_prioritarios.map(
                            (caso) => mapCasoPrioritarioToSiniestro(caso)
                        );
                        this._siniestros.next(siniestrosMapeados);
                        
                        this._loading.next(false);
                    },
                    error: () => {
                        this._loading.next(false);
                    }
                })
            );
    }
}