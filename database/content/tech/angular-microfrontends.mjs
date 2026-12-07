import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'angular-microfrontends',
  language: 'angularmicrofrontends',
  name: 'Angular Microfrontends',
  prefix: 'mfe',
  fence: 'typescript',
  runner: 'validate',
  intro:
    'Un microfrontend divide la interfaz en aplicaciones que se despliegan por separado. Module Federation permite que un shell cargue remotos en tiempo de ejecución; los contratos y la comunicación explícita evitan que la independencia se convierta en caos.',
  pitfalls: [
    'No compartas estado global mutable entre microfrontends sin un contrato.',
    'Fijar versiones incompatibles de Angular en host y remoto rompe el runtime.',
    'Un remoto caído debe mostrar un fallback, no dejar la página en blanco.',
    'Los estilos globales de un remoto pueden filtrarse al shell.',
    'No dupliques autenticación en cada microfrontend; centraliza el token.',
    'Un microfrontend no justifica un equipo si el dominio no es independiente.',
  ],
  modules: [
    [
      'Qué es un microfrontend',
      'Divide la interfaz por dominios que pueden evolucionar por separado.',
      'Microfrontend::Aplicación independiente que compone una parte de la UI.|Shell::Contenedor que integra los remotos.|Dominio::Límite funcional con equipo y despliegue propios.|Independencia::Cada remoto puede desplegarse sin reconstruir el shell.',
      `export interface Microfrontend {
  name: string;
  remoteEntry: string;
  exposedModule: string;
  routePath: string;
}`,
    ],
    [
      'Cuándo usarlo',
      'Evalúa si el problema real justifica la complejidad distribuida.',
      'Equipos::Varios equipos necesitan desplegar a ritmos distintos.|Legacy::Migración incremental de una aplicación grande.|Acoplamiento::Un dominio bien delimitado reduce el riesgo.|Coste::Más infraestructura, contratos y observabilidad.',
      `export interface Decision {
  equiposIndependientes: boolean;
  dominiosClaros: boolean;
  despliegueSeparado: boolean;
  motivo: string;
}`,
    ],
    [
      'Module Federation',
      'Comparte código y carga módulos remotos en tiempo de ejecución.',
      'Host::Aplicación que consume remotos.|Remote::Aplicación que expone módulos.|remoteEntry::Manifiesto con los módulos disponibles.|shared::Dependencias comunes para no duplicarlas.',
      `// webpack.config.js del host
const { ModuleFederationPlugin } = require('webpack').container;

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        misiones: 'misiones@http://localhost:4201/remoteEntry.js'
      },
      shared: ['@angular/core', '@angular/common', '@angular/router']
    })
  ]
};`,
    ],
    [
      'Host y remoto',
      'Distingue responsabilidades y evita dependencias circulares.',
      'Host::Orquesta layout, rutas y autenticación.|Remote::Expone componentes o rutas de su dominio.|Contrato::El host solo conoce la interfaz pública.|Dirección::El remoto no debe importar código del host.',
      `export interface RemoteMisiones {
  mount(elemento: HTMLElement): void;
  unmount(): void;
}`,
    ],
    [
      'Configurar el host',
      'Declara remotos, shared y el entry point del shell.',
      'remotes::Mapa de nombre a URL del remoteEntry.|shared::Versiones únicas de Angular y RxJS.|filename::Nombre del archivo de entrada.|publicPath::Base para cargar chunks.',
      `// webpack.config.js
new ModuleFederationPlugin({
  name: 'shell',
  filename: 'remoteEntry.js',
  remotes: {
    misiones: 'misiones@https://cdn.codequest.dev/misiones/remoteEntry.js',
    perfil: 'perfil@https://cdn.codequest.dev/perfil/remoteEntry.js'
  },
  shared: {
    '@angular/core': { singleton: true, strictVersion: true },
    '@angular/common': { singleton: true, strictVersion: true },
    '@angular/router': { singleton: true, strictVersion: true }
  }
});`,
    ],
    [
      'Configurar el remoto',
      'Expón solo los módulos públicos y comparte las dependencias base.',
      'exposes::Mapa de módulos públicos.|name::Identificador único del remoto.|shared::Debe coincidir con el host.|library::Formato de carga remota.',
      `// webpack.config.js del remoto
new ModuleFederationPlugin({
  name: 'misiones',
  filename: 'remoteEntry.js',
  exposes: {
    './routes': './src/app/misiones.routes.ts',
    './widget': './src/app/widget.component.ts'
  },
  shared: {
    '@angular/core': { singleton: true, strictVersion: true },
    '@angular/common': { singleton: true, strictVersion: true }
  }
});`,
    ],
    [
      'Exponer rutas',
      'Publica un conjunto de rutas que el shell puede montar.',
      'loadChildren::Carga las rutas del remoto.|RouterModule::Registra las rutas internas.|Prefijo::El shell decide bajo qué URL vive el dominio.|Aislamiento::Las rutas internas no conocen el layout del shell.',
      `import { Routes } from '@angular/router';

export const MISIONES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./lista/lista.component').then(m => m.ListaComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./detalle/detalle.component').then(m => m.DetalleComponent)
  }
];`,
    ],
    [
      'Cargar un remoto',
      'Integra el remoto en una ruta del shell con carga diferida.',
      'loadRemoteModule::Carga un módulo federado.|Webpack::El runtime resuelve el remoteEntry.|Ruta::El shell conserva el control de la URL.|Error::La carga puede fallar y necesita fallback.',
      `import { loadRemoteModule } from '@angular-architects/module-federation';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'misiones',
    loadChildren: () => loadRemoteModule({
      type: 'module',
      remoteEntry: 'https://cdn.codequest.dev/misiones/remoteEntry.js',
      exposedModule: './routes'
    }).then(m => m.MISIONES_ROUTES)
  }
];`,
    ],
    [
      'Dependencias compartidas',
      'Evita duplicar Angular y RxJS en cada remoto.',
      'singleton::Una sola instancia en el runtime.|strictVersion::Falla si las versiones no encajan.|eager::Carga la dependencia al inicio.|Fallback::Permite usar una versión compatible.',
      `shared: {
  '@angular/core': { singleton: true, strictVersion: true, requiredVersion: '^18.0.0' },
  '@angular/common': { singleton: true, strictVersion: true, requiredVersion: '^18.0.0' },
  rxjs: { singleton: true, strictVersion: false, requiredVersion: '^7.8.0' }
}`,
    ],
    [
      'Versionado',
      'Coordina versiones sin bloquear despliegues independientes.',
      'Semver::Comunica cambios compatibles e incompatibles.|Contrato::La interfaz pública es lo que se versiona.|Compatibilidad::Host y remoto deben compartir el framework base.|Ventana::Despliega de forma compatible durante la transición.',
      `export interface ContratoMisiones {
  version: '1.0.0';
  montar(elemento: HTMLElement): Promise<void>;
  desmontar(): Promise<void>;
}`,
    ],
    [
      'Contratos',
      'Define la interfaz pública antes de implementar el remoto.',
      'Contrato::Tipos y funciones que el host puede usar.|Estable::Cambiarlo rompe consumidores.|Pequeño::Expón lo mínimo necesario.|Documentado::Incluye ejemplos de uso.',
      `export interface MisionesApi {
  listar(): Promise<MisionResumen[]>;
  abrir(id: number): void;
}

export interface MisionResumen {
  id: number;
  titulo: string;
}`,
    ],
    [
      'Comunicación',
      'Elige eventos, props o un bus explícito según el acoplamiento.',
      'Props::Datos del host al remoto.|Eventos::El remoto notifica algo al host.|Bus::Canal compartido para eventos de dominio.|Acoplamiento::Cuantos menos canales, mejor.',
      `export type EventoJuego =
  | { tipo: 'mision-completada'; id: number }
  | { tipo: 'nivel-subido'; nivel: number };

export interface BusEventos {
  emitir(evento: EventoJuego): void;
  escuchar(handler: (evento: EventoJuego) => void): () => void;
}`,
    ],
    [
      'Custom events',
      'Comunica remotos y shell con eventos del navegador desacoplados.',
      'CustomEvent::Evento con datos tipados.|dispatchEvent::Emite desde el remoto.|addEventListener::Escucha en el host.|Limpieza::Elimina el listener al desmontar.',
      `const evento = new CustomEvent('codequest:mision', {
  detail: { id: 7, xp: 30 }
});
window.dispatchEvent(evento);

window.addEventListener('codequest:mision', (evento) => {
  const detalle = (evento as CustomEvent).detail;
  console.log('Misión completada', detalle.id);
});`,
    ],
    [
      'Estado compartido',
      'Decide qué estado vive en el shell y qué pertenece a cada dominio.',
      'Shell state::Sesión, tema y navegación global.|Domain state::Datos propios del microfrontend.|Duplicación::Evita dos fuentes de verdad.|Sincronización::Usa eventos o un store compartido mínimo.',
      `export interface SesionCompartida {
  usuarioId: number | null;
  token: string | null;
  tema: 'claro' | 'oscuro';
}

export const SESION_INICIAL: SesionCompartida = {
  usuarioId: null,
  token: null,
  tema: 'claro'
};`,
    ],
    [
      'Routing del shell',
      'El shell controla la URL global y delega prefijos a cada dominio.',
      'Prefijo::Cada microfrontend vive bajo una ruta estable.|Deep link::La URL debe funcionar al recargar.|404::El shell gestiona rutas desconocidas.|Back/forward::El historial debe comportarse con normalidad.',
      `export const SHELL_ROUTES = [
  { path: 'misiones', loadChildren: () => cargarMisiones() },
  { path: 'perfil', loadChildren: () => cargarPerfil() },
  { path: '', pathMatch: 'full', redirectTo: 'misiones' },
  { path: '**', component: NoEncontradoComponent }
];`,
    ],
    [
      'Rutas remotas',
      'Mantén las rutas internas del remoto independientes del shell.',
      'Relative routes::El remoto no asume el prefijo absoluto.|RouterModule.forChild::Registra rutas hijas.|baseHref::Configura la base del despliegue.|Links::Usa rutas relativas dentro del dominio.',
      `import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaComponent } from './lista.component';

const routes: Routes = [{ path: '', component: ListaComponent }];

@NgModule({ imports: [RouterModule.forChild(routes)] })
export class MisionesRoutingModule { }`,
    ],
    [
      'Aislamiento de estilos',
      'Evita que los estilos de un remoto contaminen el shell.',
      'Encapsulation::Los estilos del componente quedan limitados.|Shadow DOM::Aislamiento más fuerte si se necesita.|Prefijos::Convención de clases por dominio.|Global::Reserva los estilos globales para el design system.',
      `import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-misiones',
  standalone: true,
  template: '<section class="mfe-misiones"><ng-content /></section>',
  encapsulation: ViewEncapsulation.Emulated
})
export class MisionesComponent { }`,
    ],
    [
      'Design system',
      'Comparte tokens y componentes visuales sin acoplar los despliegues.',
      'Tokens::Colores, espaciado y tipografía como variables.|Librería::Componentes compartidos versionados.|Contrato visual::Cambios compatibles y documentados.|Temas::El shell puede cambiar variables globales.',
      `:root {
  --cq-color-brand: #5b21b6;
  --cq-color-candy: #ec4899;
  --cq-radius: 18px;
  --cq-shadow: 0 6px 0 rgba(36, 26, 74, 0.2);
}`,
    ],
    [
      'Autenticación entre microfrontends',
      'Centraliza el token y compártelo con un contrato seguro.',
      'Shell auth::El shell inicia sesión y renueva el token.|Token::Se pasa a los remotos por un contrato.|Almacenamiento::Evita localStorage si puedes usar cookies seguras.|Expiración::Los remotos deben reaccionar a un 401.',
      `export interface AuthPort {
  token(): string | null;
  onExpired(handler: () => void): () => void;
}

export class ShellAuth implements AuthPort {
  private actual: string | null = null;

  token() {
    return this.actual;
  }

  onExpired(handler: () => void) {
    window.addEventListener('codequest:auth-expired', handler);
    return () => window.removeEventListener('codequest:auth-expired', handler);
  }
}`,
    ],
    [
      'Despliegue independiente',
      'Publica cada remoto sin reconstruir el shell.',
      'CDN::Cada remoto tiene su URL versionada.|Manifiesto::El shell descubre la URL vigente.|Rollback::Puedes volver a una versión anterior.|Cache busting::Los nombres con hash evitan versiones viejas.',
      `{
  "misiones": "https://cdn.codequest.dev/misiones/1.4.2/remoteEntry.js",
  "perfil": "https://cdn.codequest.dev/perfil/2.0.1/remoteEntry.js"
}`,
    ],
    [
      'CI/CD',
      'Automatiza build, pruebas y publicación de cada microfrontend.',
      'Pipeline::Cada repositorio construye su remoto.|Contrato::Las pruebas verifican compatibilidad.|Publicación::Sube artefactos con versión inmutable.|Shell::Actualiza el manifiesto solo tras validar.',
      `{
  "scripts": {
    "build": "ng build --configuration production",
    "test": "ng test --watch=false",
    "publish": "node scripts/publicar-remoto.mjs"
  }
}`,
    ],
    [
      'Observabilidad',
      'Detecta fallos de carga y mide la experiencia de cada remoto.',
      'Trazas::Un identificador común entre shell y remotos.|Errores::Reporta fallos con el nombre del remoto.|Métricas::Tiempo de carga y versión desplegada.|Alertas::Avisa si un remoto deja de responder.',
      `export function reportarError(remoto: string, error: unknown) {
  console.error('[mfe]', remoto, error);
  navigator.sendBeacon('/api/telemetria', JSON.stringify({
    remoto,
    mensaje: String(error),
    version: '1.4.2'
  }));
}`,
    ],
    [
      'Fallbacks',
      'Mantén la aplicación usable cuando un remoto no carga.',
      'Timeout::No esperes indefinidamente.|Fallback::Muestra un mensaje y un reintento.|Aislamiento::Un dominio caído no debe tumbar el shell.|Reintento::Vuelve a cargar el remoteEntry si tiene sentido.',
      `export async function cargarConFallback<T>(carga: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await Promise.race([
      carga(),
      new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
    ]);
  } catch {
    return fallback;
  }
}`,
    ],
    [
      'Seguridad',
      'Trata cada remoto como código de terceros y limita su impacto.',
      'Integridad::Firma o verifica los artefactos publicados.|CSP::Restringe los orígenes de scripts permitidos.|Permisos::Cada remoto recibe solo el token y los datos que necesita.|Auditoría::Revisa dependencias y versiones.',
      `export interface PermisosRemoto {
  puedeLeerPerfil: boolean;
  puedeEscribirMisiones: boolean;
  puedeAdministrar: boolean;
}

export const PERMISOS_MISIONES: PermisosRemoto = {
  puedeLeerPerfil: false,
  puedeEscribirMisiones: true,
  puedeAdministrar: false
};`,
    ],
    [
      'Pruebas',
      'Prueba contratos, carga y fallback sin depender de todos los remotos.',
      'Contract test::Verifica que el remoto cumple la interfaz.|Mount test::Monta y desmonta el remoto.|Fallback test::Simula un remoto caído.|E2E::Cubre el flujo principal en el shell.',
      `describe('Contrato de misiones', () => {
  it('expone montar y desmontar', async () => {
    const remoto = await import('misiones/routes');
    expect(typeof remoto.MISIONES_ROUTES).toBe('object');
  });
});`,
    ],
    [
      'Rendimiento',
      'Evita que la composición multiplique el JavaScript descargado.',
      'Shared::Una sola copia de Angular.|Lazy::Carga cada dominio al entrar.|Prefetch::Adelanta remotos probables sin bloquear.|Bundle budget::Fija límites por remoto.',
      `export interface Presupuesto {
  remoto: string;
  maxKb: number;
}

export const PRESUPUESTOS: Presupuesto[] = [
  { remoto: 'misiones', maxKb: 180 },
  { remoto: 'perfil', maxKb: 120 },
  { remoto: 'tienda', maxKb: 220 }
];`,
    ],
    [
      'Migración strangler',
      'Sustituye una aplicación grande por dominios sin una reescritura total.',
      'Strangler::Envuelve la app antigua y migra por partes.|Proxy::El shell decide si sirve legacy o nuevo.|Riesgo::Migra primero un dominio con límites claros.|Medición::Compara errores y rendimiento en cada paso.',
      `export interface RutaMigrada {
  prefijo: string;
  destino: 'legacy' | 'nuevo';
  desde: string;
}

export const MIGRACION: RutaMigrada[] = [
  { prefijo: '/misiones', destino: 'nuevo', desde: '2026-01-01' },
  { prefijo: '/perfil', destino: 'legacy', desde: '2026-03-01' }
];`,
    ],
    [
      'Monorepo y Nx',
      'Organiza varios remotos con herramientas compartidas y límites claros.',
      'Nx::Gestiona proyectos, caché y generadores.|Project graph::Visualiza dependencias entre dominios.|Boundaries::Impide imports entre dominios no permitidos.|Affected::Ejecuta solo lo que cambió.',
      `{
  "projects": {
    "shell": { "root": "apps/shell" },
    "misiones": { "root": "apps/misiones" },
    "perfil": { "root": "apps/perfil" },
    "shared-ui": { "root": "libs/shared-ui" }
  }
}`,
    ],
    [
      'Gobierno',
      'Define reglas para que la independencia siga siendo sostenible.',
      'Ownership::Cada dominio tiene un equipo responsable.|Contrato::Cambios incompatibles requieren versión nueva.|Revisión::El shell revisa manifiestos y presupuestos.|Documentación::Runbook para caídas y rollback.',
      `export interface FichaDominio {
  nombre: string;
  equipo: string;
  contratoVersion: string;
  contacto: string;
  runbook: string;
}

export const MISIONES: FichaDominio = {
  nombre: 'misiones',
  equipo: 'Equipo Juego',
  contratoVersion: '1.0.0',
  contacto: 'juego@codequest.dev',
  runbook: 'docs/runbooks/misiones.md'
};`,
    ],
    [
      'Proyecto final: shell con dos remotos',
      'Integra shell, misiones y perfil con contrato, eventos y fallback.',
      'Shell::Rutas y autenticación centralizadas.|Remotos::Misiones y perfil desplegables por separado.|Contrato::Tipos compartidos y versión explícita.|Resiliencia::Fallback visible y telemetría.',
      `export interface ManifiestoRemotos {
  misiones: string;
  perfil: string;
  versionContrato: string;
}

export const MANIFIESTO: ManifiestoRemotos = {
  misiones: 'https://cdn.codequest.dev/misiones/remoteEntry.js',
  perfil: 'https://cdn.codequest.dev/perfil/remoteEntry.js',
  versionContrato: '1.0.0'
};`,
    ],
  ],
});
