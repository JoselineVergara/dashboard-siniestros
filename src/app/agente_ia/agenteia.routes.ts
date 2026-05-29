import { inject } from '@angular/core';
import { Router, RouterStateSnapshot, Routes } from '@angular/router';
import { catchError, throwError, of, Observable } from 'rxjs'; // <-- Importamos 'of' y 'Observable' nativamente

import { AgenteIAService } from './agenteia.service';
import { CategoriaConsultas } from './agenteia.types';
import { AgenteIAComponent } from './agenteia.component';

/**
 * Resolver que pre-carga las categorías de consultas sugeridas.
 * Datos síncronos del servicio, pero encapsulados en Observable
 * para mantener consistencia con el patrón del proyecto.
 */
const agenteIAResolver = (_route: unknown, state: RouterStateSnapshot): Observable<CategoriaConsultas[]> => {
  const service = inject(AgenteIAService);
  const router  = inject(Router);

  // 'of' emite inmediatamente el valor y luego completa el Observable, 
  // reemplazando todo el bloque try/catch y new Observable.
  return of(service.categorias).pipe(
    catchError((error: unknown) => {
      console.error('[agenteIAResolver] Error al inicializar el agente:', error);
      const parentUrl = state.url.split('/').slice(0, -1).join('/');
      router.navigateByUrl(parentUrl || '/dashboard');
      return throwError(() => error);
    })
  );
};

export default [
  {
    path     : '',
    component: AgenteIAComponent,
    resolve  : {
      categorias: agenteIAResolver,
    },
  },
] as Routes;