import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'angular',
  language: 'angular',
  name: 'Angular',
  prefix: 'ng',
  fence: 'typescript',
  runner: 'validate',
  intro:
    'Angular es un framework completo con componentes, rutas, formularios, HTTP y pruebas. Los componentes describen la vista; los servicios concentran la lógica; los signals y RxJS coordinan el estado y los eventos.',
  pitfalls: [
    'No mutes un signal desde una plantilla ni dentro de un computed.',
    'Un componente que hace demasiado debería dividirse o delegar en un servicio.',
    'Olvidar el track en @for puede degradar el rendimiento de listas grandes.',
    'No te suscribas manualmente si el template puede usar async o toSignal.',
    'Los formularios reactivos necesitan validadores en el modelo, no solo en el HTML.',
    'Una ruta protegida en el cliente no sustituye la autorización del servidor.',
  ],
  modules: [
    [
      'Qué es Angular',
      'Entiende el framework, sus capas y el modelo de componentes.',
      'Componente::Combina plantilla, estilos y lógica.|Servicio::Comparte lógica y estado entre componentes.|Router::Gestiona la navegación y las rutas.|CLI::Genera y ejecuta la aplicación.',
      `import { Component } from '@angular/core';

@Component({
  selector: 'app-saludo',
  standalone: true,
  template: '<h1>Hola CodeQuest</h1>'
})
export class SaludoComponent { }`,
    ],
    [
      'CLI y workspace',
      'Crea y organiza un proyecto Angular con el CLI.',
      'ng new::Crea un workspace y una aplicación.|ng serve::Levanta el servidor de desarrollo.|ng generate::Añade componentes, servicios y guards.|angular.json::Configura builds y assets.',
      `ng new codequest --standalone --style=scss --routing
cd codequest
ng serve
ng generate component pages/dashboard
ng generate service core/game`,
    ],
    [
      'Componentes',
      'Declara selector, plantilla, estilos y ciclo de vida en una clase.',
      'Selector::Etiqueta HTML que representa el componente.|standalone::El componente declara sus propias dependencias.|templateUrl::Plantilla en un archivo aparte.|styleUrls::Estilos encapsulados del componente.',
      `import { Component } from '@angular/core';

@Component({
  selector: 'app-heroe',
  standalone: true,
  templateUrl: './heroe.component.html',
  styleUrls: ['./heroe.component.scss']
})
export class HeroeComponent {
  nombre = 'Nova';
}`,
    ],
    [
      'Plantillas',
      'Combina HTML con expresiones de Angular de forma segura.',
      'Interpolación::Muestra un valor con dobles llaves.|Expresión::Se evalúa en el contexto del componente.|Control de flujo::@if y @for sustituyen a las directivas estructurales clásicas.|Eventos::Los paréntesis escuchan eventos del DOM.',
      `@if (heroe) {
  <h2>{{ heroe.nombre }}</h2>
  <p>Nivel {{ heroe.nivel }}</p>
} @else {
  <p>Cargando héroe…</p>
}`,
    ],
    [
      'Binding de propiedades',
      'Conecta datos del componente con atributos y propiedades del DOM.',
      'Property binding::Los corchetes enlazan una propiedad.|Attribute binding::Se usa cuando no existe propiedad del elemento.|class y style::Angular tiene sintaxis específica para clases y estilos.|Seguridad::Angular escapa valores por defecto.',
      `<img [src]="heroe.avatar" [alt]="heroe.nombre" />
<button [disabled]="!heroe.activo">Luchar</button>
<div [class.vivo]="heroe.vida > 0" [style.opacity]="heroe.vida / 100"></div>`,
    ],
    [
      'Eventos',
      'Responde a clics, teclas y cambios del usuario.',
      'Event binding::Los paréntesis escuchan un evento.|$event::Contiene el evento del DOM.|Método::Es mejor delegar la lógica en un método del componente.|Teclado::keyup.enter filtra una tecla concreta.',
      `<button (click)="atacar()">Atacar</button>
<input (keyup.enter)="buscar($event)" />
<form (ngSubmit)="guardar()"></form>`,
    ],
    [
      'Control de flujo',
      'Renderiza condicionales y listas con la sintaxis moderna de Angular.',
      '@if::Renderiza un bloque solo si la condición es verdadera.|@for::Recorre una colección y exige track.|@empty::Muestra un bloque cuando la colección está vacía.|track::Identifica cada elemento para actualizar solo lo necesario.',
      `@for (mision of misiones; track mision.id) {
  <article>
    <h3>{{ mision.titulo }}</h3>
    <p>{{ mision.estado }}</p>
  </article>
} @empty {
  <p>No hay misiones todavía.</p>
}`,
    ],
    [
      'Signals',
      'Gestiona estado reactivo con valores que notifican cambios.',
      'signal::Crea un valor reactivo.|set::Reemplaza el valor.|update::Calcula el siguiente valor a partir del anterior.|Lectura::Se llama al signal como función para obtener el valor.',
      `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-contador',
  standalone: true,
  template: '<button (click)="sumar()">Energía: {{ energia() }}</button>'
})
export class ContadorComponent {
  energia = signal(50);

  sumar() {
    this.energia.update(valor => valor + 10);
  }
}`,
    ],
    [
      'Computed y effect',
      'Deriva valores y reacciona a cambios sin duplicar estado.',
      'computed::Calcula un valor a partir de otros signals.|effect::Ejecuta un efecto secundario cuando cambian sus dependencias.|Memoización::computed cachea hasta que cambia una dependencia.|Limpieza::Un effect puede devolver una función de limpieza.',
      `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-resumen',
  standalone: true,
  template: '<p>Nivel {{ nivel() }} · {{ progreso() }}%</p>'
})
export class ResumenComponent {
  xp = signal(240);
  nivel = computed(() => Math.floor(this.xp() / 100) + 1);
  progreso = computed(() => this.xp() % 100);
}`,
    ],
    [
      'Inputs y outputs',
      'Comunica componentes padre e hijo con datos y eventos.',
      'input::Declara una entrada reactiva.|output::Declara un evento de salida.|EventEmitter::Emite el valor al padre.|Model::input y output combinados para two-way binding.',
      `import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-mision-card',
  standalone: true,
  template: '<button (click)="completar.emit(id())">Completar</button>'
})
export class MisionCardComponent {
  id = input.required<number>();
  titulo = input('Misión');
  completar = output<number>();
}`,
    ],
    [
      'Ciclo de vida',
      'Ejecuta código en el momento correcto del componente.',
      'ngOnInit::Inicializa datos después de crear el componente.|ngOnChanges::Reacciona a cambios de inputs clásicos.|ngOnDestroy::Libera suscripciones y temporizadores.|afterNextRender::Trabaja con el DOM ya renderizado.',
      `import { Component, OnDestroy, OnInit } from '@angular/core';

@Component({ selector: 'app-reloj', standalone: true, template: '<p>{{ hora }}</p>' })
export class RelojComponent implements OnInit, OnDestroy {
  hora = '';
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    this.timer = setInterval(() => this.hora = new Date().toLocaleTimeString(), 1000);
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
}`,
    ],
    [
      'Servicios e inyección',
      'Comparte lógica y estado con servicios inyectables.',
      'Injectable::Marca una clase como servicio.|providedIn root::Crea una instancia única para toda la app.|inject::Obtiene una dependencia sin constructor.|Alcance::Un servicio de componente se crea por instancia.',
      `import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class MisionService {
  private http = inject(HttpClient);

  listar() {
    return this.http.get<Mision[]>('/api/misiones');
  }
}`,
    ],
    [
      'Routing',
      'Define rutas y navega entre vistas sin recargar la página.',
      'Routes::Lista de rutas y componentes.|routerLink::Navegación declarativa en la plantilla.|Router::Navegación programática.|Lazy loading::Carga rutas bajo demanda.',
      `import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'misiones/:id', loadComponent: () => import('./pages/mision/mision.component').then(m => m.MisionComponent) },
  { path: '**', redirectTo: '' }
];`,
    ],
    [
      'Parámetros de ruta',
      'Lee identificadores y query params para cargar la vista correcta.',
      'ActivatedRoute::Acceso a la ruta actual.|paramMap::Observable de parámetros.|snapshot::Valor puntual para casos simples.|withComponentInputBinding::Enlaza parámetros directamente a inputs.',
      `import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({ selector: 'app-mision', standalone: true, template: '<h1>Misión {{ id }}</h1>' })
export class MisionComponent {
  private route = inject(ActivatedRoute);
  id = this.route.snapshot.paramMap.get('id');
}`,
    ],
    [
      'Guards',
      'Impide entrar a rutas que requieren sesión o permisos.',
      'CanActivate::Decide si se puede activar una ruta.|CanMatch::Controla si la ruta existe para el usuario.|inject::Los guards funcionales usan inject.|Redirección::Devuelve un UrlTree para navegar.',
      `import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.logueado() ? true : router.createUrlTree(['/login']);
};`,
    ],
    [
      'Formularios de plantilla',
      'Crea formularios simples con ngModel y FormsModule.',
      'ngModel::Enlaza un control con una propiedad.|ngForm::Agrupa el formulario y su estado.|required::Validador HTML básico.|FormsModule::Necesario para ngModel.',
      `<form #form="ngForm" (ngSubmit)="guardar(form)">
  <input name="nombre" [(ngModel)]="heroe.nombre" required />
  <button [disabled]="form.invalid">Guardar</button>
</form>`,
    ],
    [
      'Formularios reactivos',
      'Modela el formulario en la clase para validar y probar mejor.',
      'FormGroup::Agrupa controles.|FormControl::Representa un campo y su estado.|FormBuilder::Azúcar para construir formularios.|ReactiveFormsModule::Necesario en el componente standalone.',
      `import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-heroe-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: '<form [formGroup]="form" (ngSubmit)="guardar()"><input formControlName="nombre" /></form>'
})
export class HeroeFormComponent {
  private fb = inject(FormBuilder);
  form = this.fb.group({ nombre: ['', [Validators.required, Validators.maxLength(20)]] });

  guardar() {
    if (this.form.valid) console.log(this.form.value);
  }
}`,
    ],
    [
      'Validación',
      'Muestra errores claros y valida en el servidor también.',
      'Validators::Funciones que devuelven errores.|touched::Indica que el usuario interactuó.|setErrors::Permite errores del servidor.|Mensaje::Muestra el error junto al campo.',
      `@if (form.controls.nombre.touched && form.controls.nombre.hasError('required')) {
  <p class="error">El nombre es obligatorio.</p>
}
@if (form.controls.nombre.hasError('maxlength')) {
  <p class="error">Máximo 20 caracteres.</p>
}`,
    ],
    [
      'HttpClient',
      'Consume una API con tipado y manejo de errores.',
      'provideHttpClient::Registra el cliente HTTP.|get<T>::Devuelve un Observable tipado.|catchError::Recupera o transforma errores.|HttpParams::Construye query strings seguros.',
      `import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class MisionService {
  private http = inject(HttpClient);

  buscar(estado: string) {
    const params = new HttpParams().set('estado', estado);
    return this.http.get<Mision[]>('/api/misiones', { params });
  }
}`,
    ],
    [
      'Interceptors',
      'Añade tokens, trazas o manejo global de errores a todas las peticiones.',
      'HttpInterceptorFn::Interceptor funcional.|req.clone::Crea una petición modificada.|next::Continúa la cadena.|catchError::Centraliza el tratamiento de errores.',
      `import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../core/auth.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  if (!token) return next(req);
  return next(req.clone({ setHeaders: { Authorization: 'Bearer ' + token } }));
};`,
    ],
    [
      'RxJS',
      'Compón flujos asíncronos con operadores claros.',
      'Observable::Flujo de valores en el tiempo.|pipe::Encadena operadores.|switchMap::Cancela la petición anterior al cambiar de búsqueda.|takeUntilDestroyed::Corta la suscripción al destruir el componente.',
      `import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { MisionService } from '../core/mision.service';

@Component({ selector: 'app-buscador', standalone: true, template: '<p>{{ resultados()?.length }}</p>' })
export class BuscadorComponent {
  private service = inject(MisionService);
  resultados = toSignal(this.service.buscar('ACTIVA'));
}`,
    ],
    [
      'Estado',
      'Elige dónde vive el estado y cómo se comparte.',
      'Local::Un signal dentro del componente para estado de UI.|Servicio::Estado compartido con signals o BehaviorSubject.|Store::Patrón para estado complejo y predecible.|Derivado::Evita duplicar datos que se pueden calcular.',
      `import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SesionStore {
  private readonly _xp = signal(0);
  readonly xp = this._xp.asReadonly();

  sumar(puntos: number) {
    this._xp.update(valor => valor + puntos);
  }
}`,
    ],
    [
      'Pipes',
      'Transforma valores en la plantilla sin ensuciar el componente.',
      'Pipe::Clase con transform.|DatePipe::Formatea fechas.|AsyncPipe::Suscribe y desuscribe un Observable.|Pipe puro::Solo se recalcula si cambia la entrada.',
      `import { Component } from '@angular/core';
import { DatePipe, UpperCasePipe } from '@angular/common';

@Component({
  selector: 'app-ficha',
  standalone: true,
  imports: [DatePipe, UpperCasePipe],
  template: '<p>{{ nombre | uppercase }} · {{ fecha | date:"dd/MM/yyyy" }}</p>'
})
export class FichaComponent {
  nombre = 'nova';
  fecha = new Date();
}`,
    ],
    [
      'Directivas personalizadas',
      'Añade comportamiento reutilizable a elementos del DOM.',
      'Directiva::Clase que modifica un elemento.|HostListener::Escucha eventos del host.|HostBinding::Modifica propiedades del host.|ElementRef::Acceso controlado al elemento.',
      `import { Directive, HostListener, HostBinding } from '@angular/core';

@Directive({ selector: '[appResaltar]', standalone: true })
export class ResaltarDirective {
  @HostBinding('style.transform') transform = 'scale(1)';

  @HostListener('mouseenter') entrar() {
    this.transform = 'scale(1.05)';
  }

  @HostListener('mouseleave') salir() {
    this.transform = 'scale(1)';
  }
}`,
    ],
    [
      'Componentes standalone',
      'Declara las dependencias de cada componente sin NgModule.',
      'standalone::Componente autónomo por defecto en Angular moderno.|imports::Plantillas, directivas y pipes que usa.|Routing::loadComponent carga un standalone.|Migración::Un NgModule puede convivir con standalone.',
      `import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarFigureComponent } from '../../shared/avatar-figure.component';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [RouterLink, AvatarFigureComponent],
  template: '<app-avatar-figure /><a routerLink="/dashboard">Volver</a>'
})
export class PerfilComponent { }`,
    ],
    [
      'Lazy loading',
      'Divide la aplicación en fragmentos que se cargan bajo demanda.',
      'loadComponent::Carga un componente al entrar en la ruta.|loadChildren::Carga un conjunto de rutas.|Preloading::Precarga módulos después del arranque.|Bundle::Reduce el JavaScript inicial.',
      `import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  {
    path: 'juego',
    loadChildren: () => import('./juego/juego.routes').then(m => m.JUEGO_ROUTES)
  }
];`,
    ],
    [
      'Pruebas',
      'Verifica componentes y servicios con pruebas rápidas y aisladas.',
      'TestBed::Configura el entorno de pruebas.|fixture::Instancia el componente.|detectChanges::Actualiza la vista.|HttpTestingController::Simula respuestas HTTP.',
      `import { TestBed } from '@angular/core/testing';
import { ContadorComponent } from './contador.component';

describe('ContadorComponent', () => {
  it('suma energía', () => {
    TestBed.configureTestingModule({ imports: [ContadorComponent] });
    const fixture = TestBed.createComponent(ContadorComponent);
    fixture.componentInstance.sumar();
    expect(fixture.componentInstance.energia()).toBe(60);
  });
});`,
    ],
    [
      'Rendimiento',
      'Reduce trabajo de renderizado y cargas innecesarias.',
      'OnPush::Solo revisa el componente cuando cambian sus entradas o signals.|track::Identifica elementos de una lista.|Defer::Aplaza partes de la plantilla.|Virtual scroll::Renderiza solo los elementos visibles.',
      `import { Component, ChangeDetectionStrategy, input } from '@angular/core';

@Component({
  selector: 'app-lista',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '@for (item of items(); track item.id) { <p>{{ item.nombre }}</p> }'
})
export class ListaComponent {
  items = input.required<Item[]>();
}`,
    ],
    [
      'SSR y prerender',
      'Renderiza en el servidor para mejorar la primera carga y el SEO.',
      'SSR::Genera HTML en el servidor.|Hydration::El cliente reutiliza el HTML renderizado.|Prerender::Genera páginas estáticas en la build.|Browser-only::Protege el acceso a window y document.',
      `import { Component, afterNextRender } from '@angular/core';

@Component({ selector: 'app-mapa', standalone: true, template: '<div id="mapa"></div>' })
export class MapaComponent {
  constructor() {
    afterNextRender(() => {
      document.getElementById('mapa')?.setAttribute('data-listo', 'true');
    });
  }
}`,
    ],
    [
      'Proyecto final: panel de misiones',
      'Integra rutas, servicios, signals, formularios y HTTP.',
      'Rutas::Dashboard, detalle y formulario.|Estado::Un store con signals comparte el progreso.|HTTP::Servicio tipado con interceptor de token.|Calidad::Prueba el componente y el servicio.',
      `import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class JuegoStore {
  readonly misiones = signal<Mision[]>([]);

  constructor(private http: HttpClient) { }

  cargar() {
    this.http.get<Mision[]>('/api/misiones').subscribe(datos => this.misiones.set(datos));
  }
}`,
    ],
  ],
});
