// analisis-riesgo.route.ts
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRouteSnapshot, RouterStateSnapshot, Routes } from '@angular/router';
import { catchError, of } from 'rxjs';

import { AnalisisRiesgoComponent } from './analisis-riesgo.component';
import { AnalisisRiesgoService } from './analisis-riesgo.service';

const analisisRiesgoResolver = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return of(null); // 👈 skip en SSR

    const analisisRiesgoService = inject(AnalisisRiesgoService);

    return analisisRiesgoService.getAnalisisRiesgoData().pipe(
        catchError((error) => {
            console.error('[analisisRiesgoResolver] Error al cargar análisis de riesgo:', error);
            return of(null);
        })
    );
};

export default [
    {
        path     : '',
        component: AnalisisRiesgoComponent,
        resolve  : {
            data: analisisRiesgoResolver,
        },
    },
] as Routes;