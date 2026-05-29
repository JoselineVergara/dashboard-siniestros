import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, Routes } from '@angular/router';
import { catchError, of } from 'rxjs';

import { SiniestrosComponent } from './siniestros.component';
import { SiniestrosService } from './siniestros.service';

const siniestrosResolver = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    const siniestrosService = inject(SiniestrosService);
    const router = inject(Router);

    return siniestrosService.getDashboardData().pipe(
        catchError((error) => {
            console.error('[siniestrosResolver] Error al cargar siniestros:', error);
            // Retorna un objeto vacío para que el componente cargue igual
            return of(null);
        })
    );
};

export default [
    {
        path     : '',
        component: SiniestrosComponent,
        resolve  : {
            siniestros: siniestrosResolver,
        },
    },
] as Routes;