import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'react',
  language: 'react',
  name: 'React',
  prefix: 'react',
  fence: 'tsx',
  runner: 'validate',
  intro:
    'React construye interfaces con componentes y estado declarativo. La vista es una función del estado; cuando el estado cambia, React vuelve a renderizar lo necesario. Los hooks permiten usar estado, efectos y contexto dentro de funciones.',
  pitfalls: [
    'No mutes el estado directamente: crea un valor nuevo para que React lo detecte.',
    'Una lista necesita una key estable; el índice no sirve si el orden cambia.',
    'No uses useEffect para calcular valores derivados: usa una expresión o useMemo.',
    'Las dependencias de un efecto deben reflejar todo lo que se lee dentro.',
    'Un componente no debe llamar hooks dentro de condiciones o bucles.',
    'No optimices con memo antes de medir el problema real.',
  ],
  modules: [
    [
      'Qué es React',
      'Entiende el renderizado declarativo y el árbol de componentes.',
      'Componente::Función que devuelve JSX.|Estado::Datos que cambian y provocan un nuevo render.|Props::Entradas inmutables del componente.|Virtual DOM::React compara el árbol nuevo con el anterior.',
      `export function Saludo() {
  return <h1>Hola CodeQuest</h1>;
}`,
    ],
    [
      'JSX',
      'Escribe estructura de UI con una sintaxis cercana a HTML.',
      'JSX::Expresión que produce elementos de React.|className::Equivalente a class en HTML.|Llaves::Interpolan expresiones de JavaScript.|Fragmento::Agrupa elementos sin crear un nodo extra.',
      `export function Ficha() {
  const nombre = 'Nova';
  const nivel = 7;
  return (
    <>
      <h2>{nombre}</h2>
      <p className="nivel">Nivel {nivel}</p>
    </>
  );
}`,
    ],
    [
      'Componentes',
      'Divide la interfaz en piezas reutilizables y con una responsabilidad.',
      'Función::Un componente es una función que devuelve JSX.|Nombre::Empieza con mayúscula para distinguirlo de una etiqueta HTML.|Composición::Los componentes se usan dentro de otros.|Archivo::Cada componente suele vivir en su propio archivo.',
      `type HeroeProps = { nombre: string; nivel: number };

export function Heroe({ nombre, nivel }: HeroeProps) {
  return (
    <article>
      <h3>{nombre}</h3>
      <p>Nivel {nivel}</p>
    </article>
  );
}`,
    ],
    [
      'Props',
      'Pasa datos de padre a hijo y mantén el flujo unidireccional.',
      'Props::Objeto con los datos que recibe el componente.|Read-only::El hijo no debe modificar sus props.|children::Contenido anidado entre etiquetas.|Tipado::TypeScript describe el contrato del componente.',
      `type CardProps = {
  titulo: string;
  children: React.ReactNode;
};

export function Card({ titulo, children }: CardProps) {
  return (
    <section className="card">
      <h3>{titulo}</h3>
      {children}
    </section>
  );
}`,
    ],
    [
      'Estado con useState',
      'Guarda datos que cambian y actualiza la interfaz al modificarlos.',
      'useState::Hook que devuelve valor y función de actualización.|Actualización funcional::Usa setValor(prev => prev + 1) cuando dependes del anterior.|Inmutabilidad::Crea un objeto nuevo en lugar de mutar el existente.|Re-render::Cambiar el estado programa un nuevo render.',
      `import { useState } from 'react';

export function Contador() {
  const [energia, setEnergia] = useState(50);

  return (
    <button onClick={() => setEnergia(energia + 10)}>
      Energía: {energia}
    </button>
  );
}`,
    ],
    [
      'Eventos',
      'Responde a interacciones con manejadores tipados.',
      'onClick::Manejador de clic.|event::Objeto sintético de React.|preventDefault::Evita el comportamiento del navegador.|Tipado::React.MouseEvent y React.ChangeEvent describen el evento.',
      `export function Formulario() {
  function enviar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    console.log('Enviado');
  }

  return <form onSubmit={enviar}><button>Guardar</button></form>;
}`,
    ],
    [
      'Renderizado condicional',
      'Muestra una cosa u otra según el estado.',
      'Ternario::Ideal para dos alternativas.|&&::Muestra un bloque solo si la condición es verdadera.|Variable::Extrae el JSX a una variable si la condición es compleja.|Null::Devolver null no renderiza nada.',
      `export function Estado({ cargando, error }: { cargando: boolean; error?: string }) {
  if (cargando) return <p>Cargando…</p>;
  if (error) return <p role="alert">{error}</p>;
  return <p>Listo</p>;
}`,
    ],
    [
      'Listas y keys',
      'Renderiza colecciones con identidad estable.',
      'map::Transforma datos en elementos JSX.|key::Identifica cada elemento entre renders.|Estable::Usa el id del dato, no el índice si la lista cambia.|Fragment::Agrupa elementos con key.',
      `export function Misiones({ misiones }: { misiones: Mision[] }) {
  return (
    <ul>
      {misiones.map(mision => (
        <li key={mision.id}>{mision.titulo}</li>
      ))}
    </ul>
  );
}`,
    ],
    [
      'useEffect',
      'Sincroniza el componente con sistemas externos.',
      'useEffect::Ejecuta un efecto después del render.|Dependencias::El array decide cuándo se vuelve a ejecutar.|Limpieza::Devuelve una función para cancelar suscripciones.|Sin efecto::No lo uses para calcular datos derivados.',
      `import { useEffect, useState } from 'react';

export function Reloj() {
  const [hora, setHora] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setHora(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  return <p>{hora}</p>;
}`,
    ],
    [
      'useRef',
      'Guarda un valor mutable o referencia un nodo del DOM.',
      'useRef::Devuelve un objeto con current.|DOM::Puedes enfocar un input o medir un elemento.|Sin re-render::Cambiar current no vuelve a renderizar.|Valor persistente::Conserva un valor entre renders.',
      `import { useRef } from 'react';

export function Buscador() {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <input ref={input} />
      <button onClick={() => input.current?.focus()}>Enfocar</button>
    </>
  );
}`,
    ],
    [
      'useMemo y useCallback',
      'Evita cálculos o funciones nuevas cuando no hace falta.',
      'useMemo::Memoriza un valor calculado.|useCallback::Memoriza una función.|Dependencias::Solo recalcula si cambian.|Medición::Úsalos cuando el coste lo justifique.',
      `import { useMemo, useState } from 'react';

export function Ranking({ xp }: { xp: number[] }) {
  const [filtro, setFiltro] = useState(0);
  const total = useMemo(() => xp.filter(p => p > filtro).reduce((a, b) => a + b, 0), [xp, filtro]);

  return <p>Total: {total}</p>;
}`,
    ],
    [
      'Hooks personalizados',
      'Extrae lógica reutilizable con estado y efectos.',
      'use::Un hook propio empieza por use.|Composición::Puede usar otros hooks.|Retorno::Devuelve solo lo que el consumidor necesita.|Prueba::Se prueba a través de un componente o con renderHook.',
      `import { useEffect, useState } from 'react';

export function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const activar = () => setOnline(true);
    const desactivar = () => setOnline(false);
    window.addEventListener('online', activar);
    window.addEventListener('offline', desactivar);
    return () => {
      window.removeEventListener('online', activar);
      window.removeEventListener('offline', desactivar);
    };
  }, []);

  return online;
}`,
    ],
    [
      'Context',
      'Comparte estado global sin pasar props por todos los niveles.',
      'createContext::Crea el contexto.|Provider::Provee el valor a sus descendientes.|useContext::Lee el valor más cercano.|Alcance::No abuses del contexto para todo el estado.',
      `import { createContext, useContext } from 'react';

type Tema = 'claro' | 'oscuro';
const TemaContext = createContext<Tema>('claro');

export function useTema() {
  return useContext(TemaContext);
}

export function Panel() {
  const tema = useTema();
  return <div className={tema}>Panel</div>;
}`,
    ],
    [
      'useReducer',
      'Gestiona estado complejo con acciones explícitas.',
      'reducer::Función pura que recibe estado y acción.|dispatch::Envía una acción al reducer.|Action::Objeto con tipo y datos.|Ventaja::Centraliza las transiciones y facilita las pruebas.',
      `import { useReducer } from 'react';

type Estado = { xp: number; nivel: number };
type Accion = { type: 'sumar'; puntos: number };

function reducer(estado: Estado, accion: Accion): Estado {
  if (accion.type === 'sumar') {
    const xp = estado.xp + accion.puntos;
    return { xp, nivel: Math.floor(xp / 100) + 1 };
  }
  return estado;
}`,
    ],
    [
      'Formularios controlados',
      'Mantén el valor del formulario en el estado de React.',
      'value::El input refleja el estado.|onChange::Actualiza el estado con cada cambio.|Validación::Puedes validar en tiempo real.|Envío::El estado es la fuente de verdad.',
      `import { useState } from 'react';

export function NombreForm() {
  const [nombre, setNombre] = useState('');

  return (
    <form onSubmit={e => { e.preventDefault(); console.log(nombre); }}>
      <input value={nombre} onChange={e => setNombre(e.target.value)} />
      <button disabled={!nombre.trim()}>Guardar</button>
    </form>
  );
}`,
    ],
    [
      'Formularios no controlados',
      'Deja que el DOM gestione el valor y léelo con FormData o refs.',
      'uncontrolled::El input mantiene su propio valor.|FormData::Recoge los campos al enviar.|useRef::Acceso directo al elemento.|Cuándo::Formularios simples o integración con librerías.',
      `export function AltaHeroe() {
  function enviar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    console.log(datos.get('nombre'));
  }

  return <form onSubmit={enviar}><input name="nombre" /><button>Crear</button></form>;
}`,
    ],
    [
      'React Router',
      'Navega entre vistas y lee parámetros de la URL.',
      'BrowserRouter::Proporciona el historial del navegador.|Route::Asocia una ruta con un elemento.|Link::Navegación sin recargar.|useParams::Lee parámetros dinámicos.',
      `import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router-dom';

function Mision() {
  const { id } = useParams();
  return <h1>Misión {id}</h1>;
}

export function App() {
  return (
    <BrowserRouter>
      <nav><Link to="/misiones/7">Misión 7</Link></nav>
      <Routes><Route path="/misiones/:id" element={<Mision />} /></Routes>
    </BrowserRouter>
  );
}`,
    ],
    [
      'Data fetching',
      'Carga datos con estados de carga, error y cancelación.',
      'fetch::Petición HTTP nativa.|AbortController::Cancela la petición al desmontar.|Estados::Cargando, error y datos.|Async::Una función async dentro del efecto.',
      `import { useEffect, useState } from 'react';

export function Misiones() {
  const [datos, setDatos] = useState<Mision[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/misiones', { signal: controller.signal })
      .then(r => r.json())
      .then(setDatos)
      .catch(e => { if (e.name !== 'AbortError') setError('No se pudo cargar'); });
    return () => controller.abort();
  }, []);

  return error ? <p>{error}</p> : <p>{datos.length} misiones</p>;
}`,
    ],
    [
      'TanStack Query',
      'Gestiona caché, reintentos y estado del servidor sin reinventarlo.',
      'useQuery::Declara una consulta con clave y función.|queryKey::Identifica la caché.|staleTime::Tiempo en que los datos se consideran frescos.|useMutation::Ejecuta escrituras e invalida consultas.',
      `import { useQuery } from '@tanstack/react-query';

export function Misiones() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['misiones'],
    queryFn: () => fetch('/api/misiones').then(r => r.json())
  });

  if (isLoading) return <p>Cargando…</p>;
  if (error) return <p>Error</p>;
  return <p>{data.length} misiones</p>;
}`,
    ],
    [
      'Manejo de errores',
      'Evita pantallas en blanco con límites de error y mensajes claros.',
      'ErrorBoundary::Captura errores de render.|componentDidCatch::Registra el error.|Fallback::Muestra una alternativa útil.|Async::Los errores de promesas necesitan su propio manejo.',
      `import { Component, ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { fallo: boolean }> {
  state = { fallo: false };

  static getDerivedStateFromError() {
    return { fallo: true };
  }

  render() {
    return this.state.fallo ? <p>Algo salió mal. Recarga la página.</p> : this.props.children;
  }
}`,
    ],
    [
      'Suspense y lazy',
      'Carga código bajo demanda y muestra un fallback mientras llega.',
      'lazy::Carga un componente dinámicamente.|Suspense::Muestra un fallback mientras carga.|Code splitting::Reduce el bundle inicial.|Rutas::Combina lazy con React Router.',
      `import { lazy, Suspense } from 'react';

const Tienda = lazy(() => import('./Tienda'));

export function App() {
  return (
    <Suspense fallback={<p>Cargando tienda…</p>}>
      <Tienda />
    </Suspense>
  );
}`,
    ],
    [
      'Portals',
      'Renderiza fuera del árbol DOM del padre, por ejemplo un modal.',
      'createPortal::Mueve el JSX a otro nodo.|Modal::Evita problemas de overflow y z-index.|Accesibilidad::Gestiona foco y Escape.|Eventos::Los eventos siguen burbujeando por el árbol de React.',
      `import { createPortal } from 'react-dom';

export function Modal({ abierto, cerrar }: { abierto: boolean; cerrar: () => void }) {
  if (!abierto) return null;
  return createPortal(
    <div role="dialog" aria-modal="true">
      <button onClick={cerrar}>Cerrar</button>
    </div>,
    document.body
  );
}`,
    ],
    [
      'Refs al DOM',
      'Mide, enfoca o integra librerías que necesitan un nodo real.',
      'ref::Conecta un elemento con una referencia.|useLayoutEffect::Mide antes de pintar.|Callback ref::Útil para nodos dinámicos.|Limita::Prefiere estado y props siempre que sea posible.',
      `import { useLayoutEffect, useRef, useState } from 'react';

export function Medidor() {
  const caja = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(0);

  useLayoutEffect(() => {
    setAncho(caja.current?.getBoundingClientRect().width ?? 0);
  }, []);

  return <div ref={caja}>Ancho: {ancho}</div>;
}`,
    ],
    [
      'Composición',
      'Combina componentes pequeños en lugar de heredar comportamiento.',
      'children::El padre decide el contenido.|Slots::Props que reciben JSX.|Especialización::Un componente puede envolver otro.|Ventaja::Menos props booleanas y más claridad.',
      `type PanelProps = { cabecera: React.ReactNode; children: React.ReactNode };

export function Panel({ cabecera, children }: PanelProps) {
  return (
    <section>
      <header>{cabecera}</header>
      <div>{children}</div>
    </section>
  );
}`,
    ],
    [
      'Render props',
      'Comparte lógica dejando que el consumidor decida el render.',
      'render prop::Función que devuelve JSX.|Flexibilidad::El consumidor controla la vista.|Alternativa::Los hooks suelen ser más simples.|Uso::Librerías antiguas o componentes muy configurables.',
      `type RatonProps = {
  render: (posicion: { x: number; y: number }) => React.ReactNode;
};

export function Raton({ render }: RatonProps) {
  const [posicion, setPosicion] = useState({ x: 0, y: 0 });
  return (
    <div onMouseMove={e => setPosicion({ x: e.clientX, y: e.clientY })}>
      {render(posicion)}
    </div>
  );
}`,
    ],
    [
      'Componentes de orden superior',
      'Envuelve un componente para añadir comportamiento reutilizable.',
      'HOC::Función que recibe un componente y devuelve otro.|Props::El HOC inyecta datos o comportamiento.|DisplayName::Facilita la depuración.|Alternativa::Hooks para lógica con estado.',
      `function conCarga<P>(Componente: React.ComponentType<P & { cargando: boolean }>) {
  return function Envoltorio(props: P) {
    const cargando = false;
    return <Componente {...props} cargando={cargando} />;
  };
}`,
    ],
    [
      'Rendimiento',
      'Mide y reduce renders innecesarios sin complicar el código.',
      'React.memo::Evita re-render si las props no cambian.|useCallback::Estabiliza funciones pasadas a hijos.|Virtualización::Renderiza solo lo visible.|Profiler::Mide qué componentes tardan.',
      `import { memo } from 'react';

export const Fila = memo(function Fila({ nombre }: { nombre: string }) {
  return <li>{nombre}</li>;
});`,
    ],
    [
      'Pruebas',
      'Verifica el comportamiento visible desde el punto de vista del usuario.',
      'Testing Library::Consulta por rol y texto accesible.|userEvent::Simula interacciones reales.|Mock::Sustituye fetch o servicios.|Arrange-Act-Assert::Prepara, actúa y comprueba.',
      `import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Contador } from './Contador';

test('suma energía', async () => {
  render(<Contador />);
  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toHaveTextContent('60');
});`,
    ],
    [
      'Accesibilidad',
      'Haz la interfaz usable con teclado y lectores de pantalla.',
      'Semántica::Usa button, nav, main y headings.|aria::Añade nombres y estados cuando el HTML no basta.|Foco::Gestiona el foco en modales y rutas.|Contraste::Comprueba colores y tamaños.',
      `export function Alerta({ mensaje }: { mensaje: string }) {
  return (
    <div role="alert" aria-live="polite" className="alerta">
      {mensaje}
    </div>
  );
}`,
    ],
    [
      'Proyecto final: panel de misiones',
      'Integra estado, rutas, datos, formularios y accesibilidad.',
      'Estado::useReducer para el progreso.|Datos::Query o fetch con estados.|Rutas::Detalle de misión y listado.|Calidad::Pruebas de interacción y mensajes accesibles.',
      `import { useReducer } from 'react';

type Estado = { xp: number; misiones: number[] };
type Accion = { type: 'completar'; id: number; xp: number };

function reducer(estado: Estado, accion: Accion): Estado {
  if (accion.type === 'completar') {
    return {
      xp: estado.xp + accion.xp,
      misiones: [...estado.misiones, accion.id]
    };
  }
  return estado;
}

export function useJuego() {
  return useReducer(reducer, { xp: 0, misiones: [] });
}`,
    ],
  ],
});
