export default {
  modules: [
    {
      key: 'py-errores',
      levels: [
        {
          key: 'py-excepciones',
          lessons: [
            {
              title: 'try, except, else y finally',
              contentMarkdown: `## Manejar fallos con intención

\`try\` protege el código, \`except\` captura un error concreto, \`else\` se ejecuta si no hubo error y \`finally\` se ejecuta siempre.

\`\`\`python
try:
    numero = int("cero")
except ValueError:
    print("El texto no es un número")
else:
    print("Número:", numero)
finally:
    print("Fin del intento")
\`\`\`

Captura solo lo que sabes manejar. Un \`except Exception\` vacío oculta errores y dificulta la depuración. Para lanzar un error usa \`raise ValueError("mensaje")\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué bloque se ejecuta siempre?',
                  options: ['try', 'except', 'else', 'finally'],
                  answerIndex: 3,
                  explanation: 'finally se ejecuta haya error o no.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el bloque que captura el error: ___ ValueError:',
                  answer: 'except',
                  explanation: 'except recibe el tipo de excepción que quiere manejar.',
                },
              ],
            },
            {
              title: 'Errores propios y encadenados',
              contentMarkdown: `## Errores con nombre de dominio

Puedes crear excepciones heredando de \`Exception\`. Sirven para expresar reglas del juego que no encajan en las excepciones estándar.

\`\`\`python
class NivelBloqueadoError(Exception):
    pass

try:
    raise NivelBloqueadoError("Completa el nivel 1")
except NivelBloqueadoError as error:
    print(error)
\`\`\`

\`raise ... from ...\` encadena la causa original y conserva el contexto. No lances excepciones para controlar el flujo normal: úsalas para condiciones excepcionales.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿De qué clase hereda una excepción personalizada?',
                  options: ['object', 'Exception', 'Error', 'BaseException'],
                  answerIndex: 1,
                  explanation: 'Las excepciones personalizadas heredan de Exception.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el lanzamiento del error: ___ NivelBloqueadoError("...")',
                  answer: 'raise',
                  explanation: 'raise inicia la propagación de la excepción.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: división segura',
            instructions: 'Intenta dividir 10 entre 0 dentro de try/except y muestra No se puede dividir entre cero.',
            starterCode: `try:
    # Intenta la división.
    pass
except ZeroDivisionError:
    print("No se puede dividir entre cero")
`,
            solutionCode: `try:
    print(10 / 0)
except ZeroDivisionError:
    print("No se puede dividir entre cero")
`,
            expectedOutput: 'No se puede dividir entre cero',
          },
        },
        {
          key: 'py-context',
          lessons: [
            {
              title: 'with y context managers',
              contentMarkdown: `## Abrir y cerrar sin olvidar

Un **context manager** garantiza la limpieza al salir de un bloque \`with\`, incluso si hay una excepción. Los archivos son el ejemplo más común.

\`\`\`python
with open("datos.txt", "w", encoding="utf-8") as archivo:
    archivo.write("Nova")

with open("datos.txt", encoding="utf-8") as archivo:
    print(archivo.read())
\`\`\`

Al salir del \`with\`, el archivo se cierra automáticamente. \`encoding="utf-8"\` evita sorpresas con acentos y emojis entre sistemas operativos.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué garantiza with?',
                  options: ['Que el recurso se libere al salir', 'Que no haya errores', 'Que el archivo sea más pequeño', 'Que se ejecute dos veces'],
                  answerIndex: 0,
                  explanation: 'with llama a la limpieza del context manager al salir.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la apertura de un archivo: ___ open("datos.txt", "w") as f:',
                  answer: 'with',
                  explanation: 'with abre el contexto y asegura el cierre.',
                },
              ],
            },
            {
              title: 'Crear tu propio context manager',
              contentMarkdown: `## Recursos con entrada y salida

Con \`@contextmanager\` puedes crear un context manager a partir de una función generadora. El código antes del \`yield\` es la entrada; el de después, la salida.

\`\`\`python
from contextlib import contextmanager

@contextmanager
def recurso():
    print("abierto")
    try:
        yield "listo"
    finally:
        print("cerrado")

with recurso() as valor:
    print(valor)
\`\`\`

El \`try/finally\` asegura que la limpieza ocurra aunque el bloque falle. Es una herramienta elegante para temporizadores, transacciones y conexiones.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué decorador crea un context manager desde una función?',
                  options: ['@contextmanager', '@with', '@resource', '@cleanup'],
                  answerIndex: 0,
                  explanation: '@contextmanager de contextlib transforma una función generadora.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la salida del context manager: yield "listo" → el código después se ejecuta al ___',
                  answer: 'salir',
                  explanation: 'La parte posterior al yield se ejecuta al salir del bloque with.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: recurso que se cierra',
            instructions: 'Crea un context manager con @contextmanager que imprima abierto, entregue el valor ok y al salir imprima cerrado.',
            starterCode: `from contextlib import contextmanager

@contextmanager
def recurso():
    # abierto, yield y cerrado.
    yield "ok"

with recurso() as valor:
    print(valor)
`,
            solutionCode: `from contextlib import contextmanager

@contextmanager
def recurso():
    print("abierto")
    try:
        yield "ok"
    finally:
        print("cerrado")

with recurso() as valor:
    print(valor)
`,
            expectedOutput: 'abierto\nok\ncerrado',
          },
        },
      ],
    },
    {
      key: 'py-archivos',
      levels: [
        {
          key: 'py-pathlib',
          lessons: [
            {
              title: 'Rutas con pathlib',
              contentMarkdown: `## Rutas portables

\`pathlib.Path\` representa rutas y funciona igual en Windows, Linux y macOS. Con \`/\` se componen rutas sin pegar barras a mano.

\`\`\`python
from pathlib import Path

carpeta = Path("datos")
carpeta.mkdir(exist_ok=True)
archivo = carpeta / "puntos.txt"
archivo.write_text("120", encoding="utf-8")
print(archivo.read_text(encoding="utf-8"))
\`\`\`

\`exists\`, \`is_file\` y \`suffix\` permiten inspeccionar. \`glob("*.txt")\` lista archivos por patrón. Los laboratorios trabajan en un directorio temporal.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué operador une rutas con pathlib?',
                  options: ['+', '/', '&', '.'],
                  answerIndex: 1,
                  explanation: 'Path permite unir con / de forma portable.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la escritura de texto: archivo.___("hola", encoding="utf-8")',
                  answer: 'write_text',
                  explanation: 'write_text escribe el contenido de un archivo de texto.',
                },
              ],
            },
            {
              title: 'Leer, escribir y recorrer',
              contentMarkdown: `## Archivos de texto en la práctica

\`read_text\` carga todo el contenido; \`open\` con un bucle procesa línea a línea. Para archivos grandes, la segunda opción usa menos memoria.

\`\`\`python
from pathlib import Path

ruta = Path("equipo.txt")
ruta.write_text("Nova\\nLumen\\n", encoding="utf-8")

for linea in ruta.read_text(encoding="utf-8").splitlines():
    print(linea.strip())

for archivo in Path(".").glob("*.txt"):
    print(archivo.name)
\`\`\`

\`splitlines()\` separa por saltos de línea sin dejar el \`\\n\`. Comprueba siempre si el archivo existe antes de leerlo fuera de un try/except.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método separa un texto en líneas?',
                  options: ['split', 'splitlines', 'lines', 'readlines'],
                  answerIndex: 1,
                  explanation: 'splitlines devuelve una lista sin los saltos de línea.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el patrón de archivos de texto: Path(".").___("*.txt")',
                  answer: 'glob',
                  explanation: 'glob busca archivos que coincidan con el patrón.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: archivo con pathlib',
            instructions: 'Escribe Nova en datos.txt con pathlib, léelo y muestra el contenido.',
            starterCode: `from pathlib import Path

ruta = Path("datos.txt")
# Escribe y lee el archivo.
`,
            solutionCode: `from pathlib import Path

ruta = Path("datos.txt")
ruta.write_text("Nova", encoding="utf-8")
print(ruta.read_text(encoding="utf-8"))
`,
            expectedOutput: 'Nova',
          },
        },
        {
          key: 'py-csv-json',
          lessons: [
            {
              title: 'CSV: datos en tabla',
              contentMarkdown: `## Filas y columnas

El módulo \`csv\` lee y escribe datos tabulares. Cada fila es una lista de textos; la primera suele ser el encabezado.

\`\`\`python
import csv

with open("equipo.csv", "w", newline="", encoding="utf-8") as archivo:
    writer = csv.writer(archivo)
    writer.writerow(["nombre", "xp"])
    writer.writerow(["Nova", 275])

with open("equipo.csv", newline="", encoding="utf-8") as archivo:
    for fila in csv.reader(archivo):
        print(fila)
\`\`\`

\`newline=""\` evita líneas en blanco en Windows. \`DictReader\` devuelve cada fila como diccionario, lo que hace el código más legible.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué clase lee filas como diccionarios?',
                  options: ['csv.reader', 'csv.DictReader', 'csv.table', 'csv.load'],
                  answerIndex: 1,
                  explanation: 'DictReader usa el encabezado como claves.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la escritura de una fila: writer.___(["Nova", 275])',
                  answer: 'writerow',
                  explanation: 'writerow escribe una fila completa.',
                },
              ],
            },
            {
              title: 'JSON: objetos y listas',
              contentMarkdown: `## Guardar estructuras completas

\`json.dumps\` convierte objetos a texto y \`json.loads\` hace lo inverso. Solo funcionan con tipos básicos: dict, list, str, int, float, bool y None.

\`\`\`python
import json

heroe = {"nombre": "Nova", "nivel": 3, "logros": ["primer-paso"]}
texto = json.dumps(heroe, ensure_ascii=False)
print(texto)

recuperado = json.loads(texto)
print(recuperado["nombre"])
\`\`\`

\`ensure_ascii=False\` conserva acentos y emojis legibles. Para guardar en archivo usa \`json.dump\` y \`json.load\` directamente.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué función convierte un diccionario a texto JSON?',
                  options: ['json.loads', 'json.dumps', 'json.parse', 'json.stringify'],
                  answerIndex: 1,
                  explanation: 'dumps serializa; loads deserializa.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la opción que conserva los acentos: json.dumps(datos, ensure_ascii=___)',
                  answer: 'False',
                  explanation: 'ensure_ascii=False deja los caracteres Unicode legibles.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: héroe en JSON',
            instructions: 'Convierte el diccionario {"nombre":"Nova","nivel":3} a JSON con ensure_ascii=False y muestra el texto.',
            starterCode: `import json

heroe = {"nombre": "Nova", "nivel": 3}
# Serializa y muestra.
`,
            solutionCode: `import json

heroe = {"nombre": "Nova", "nivel": 3}
print(json.dumps(heroe, ensure_ascii=False))
`,
            expectedOutput: '{"nombre": "Nova", "nivel": 3}',
          },
        },
      ],
    },
    {
      key: 'py-iteradores',
      levels: [
        {
          key: 'py-yield',
          lessons: [
            {
              title: 'Iteradores y generadores',
              contentMarkdown: `## Producir valores bajo demanda

Un **iterador** entrega un valor cada vez con \`next()\`. Un **generador** se escribe con \`yield\` y recuerda dónde se quedó entre llamadas.

\`\`\`python
def pares(limite):
    for n in range(limite + 1):
        if n % 2 == 0:
            yield n

for n in pares(6):
    print(n)
\`\`\`

El generador no calcula todo de golpe: produce cada valor cuando se lo piden. Eso ahorra memoria y permite secuencias infinitas.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué palabra crea un generador?',
                  options: ['return', 'yield', 'emit', 'async'],
                  answerIndex: 1,
                  explanation: 'yield produce un valor y pausa la función.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el generador de pares: if n % 2 == 0: ___ n',
                  answer: 'yield',
                  explanation: 'yield entrega el número par al consumidor.',
                },
              ],
            },
            {
              title: 'Protocolo de iteración',
              contentMarkdown: `## Qué hace que algo sea iterable

Un objeto es iterable si implementa \`__iter__\`; un iterador implementa \`__iter__\` y \`__next__\`. Cuando no hay más valores, \`__next__\` lanza \`StopIteration\`.

\`\`\`python
class Contador:
    def __init__(self, limite):
        self.limite = limite
        self.actual = 0

    def __iter__(self):
        return self

    def __next__(self):
        if self.actual >= self.limite:
            raise StopIteration
        self.actual += 1
        return self.actual
\`\`\`

Los generadores ya implementan este protocolo por ti. Escríbelo a mano solo si necesitas un iterador con estado más complejo.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué excepción indica el final de un iterador?',
                  options: ['StopIteration', 'EndError', 'IteratorDone', 'ValueError'],
                  answerIndex: 0,
                  explanation: 'StopIteration detiene el bucle for.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que devuelve el iterador: def ___(self): return self',
                  answer: 'iter',
                  explanation: '__iter__ debe devolver el propio iterador.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: generador de pares',
            instructions: 'Crea un generador pares(limite) y suma los pares de 0 a 10. Muestra el total.',
            starterCode: `def pares(limite):
    for n in range(limite + 1):
        if n % 2 == 0:
            # Produce el par.
            pass

print(sum(pares(10)))
`,
            solutionCode: `def pares(limite):
    for n in range(limite + 1):
        if n % 2 == 0:
            yield n

print(sum(pares(10)))
`,
            expectedOutput: '30',
          },
        },
        {
          key: 'py-itertools',
          lessons: [
            {
              title: 'Combinar y filtrar',
              contentMarkdown: `## Herramientas para secuencias

\`itertools\` ofrece bloques reutilizables: \`chain\` une secuencias, \`combinations\` genera combinaciones, \`product\` productos cartesianos y \`groupby\` agrupa.

\`\`\`python
from itertools import chain, combinations

print(list(chain([1, 2], [3, 4])))
print(list(combinations([1, 2, 3], 2)))
\`\`\`

Estas funciones devuelven iteradores perezosos. Envuelve el resultado en \`list()\` solo si necesitas verlo o recorrerlo varias veces.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué función genera combinaciones sin repetir?',
                  options: ['chain', 'combinations', 'product', 'cycle'],
                  answerIndex: 1,
                  explanation: 'combinations elige subconjuntos de un tamaño dado.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la unión de dos listas: chain([1], ___)',
                  answer: '[2]',
                  explanation: 'chain recibe dos o más iterables y los concatena.',
                },
              ],
            },
            {
              title: 'Comprehensions avanzadas y zip',
              contentMarkdown: `## Expresiones compactas

\`zip\` combina dos secuencias en pares. Las comprehensions pueden tener condiciones y anidarse, aunque la legibilidad manda.

\`\`\`python
nombres = ["Nova", "Lumen"]
puntos = [120, 80]

for nombre, punto in zip(nombres, puntos):
    print(nombre, punto)

cuadrados = {n: n * n for n in range(4)}
print(cuadrados)

pares = (n for n in range(10) if n % 2 == 0)
\`\`\`

Un diccionario por comprensión usa \`{clave: valor for ...}\`. Un generador usa paréntesis y no guarda todos los valores.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace zip(a, b)?',
                  options: ['Suma las listas', 'Combina elementos en pares', 'Ordena', 'Elimina duplicados'],
                  answerIndex: 1,
                  explanation: 'zip empareja los elementos por posición.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el diccionario de cuadrados: {n: n * n ___ n in range(4)}',
                  answer: 'for',
                  explanation: 'La comprehension de diccionario recorre con for.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: combinaciones',
            instructions: 'Usa itertools.combinations para contar las parejas posibles de [1,2,3] y muestra el número.',
            starterCode: `from itertools import combinations

parejas = list(combinations([1, 2, 3], 2))
# Muestra cuántas parejas hay.
`,
            solutionCode: `from itertools import combinations

parejas = list(combinations([1, 2, 3], 2))
print(len(parejas))
`,
            expectedOutput: '3',
          },
        },
      ],
    },
    {
      key: 'py-decoradores',
      levels: [
        {
          key: 'py-closures',
          lessons: [
            {
              title: 'Closures: funciones que recuerdan',
              contentMarkdown: `## Estado escondido en una función

Una **closure** es una función interna que recuerda variables de la función externa aunque esta ya haya terminado. Es la base de los decoradores.

\`\`\`python
def crear_contador():
    valor = 0
    def sumar():
        nonlocal valor
        valor += 1
        return valor
    return sumar

contador = crear_contador()
print(contador())
print(contador())
\`\`\`

Cada llamada a \`crear_contador\` crea un estado independiente. \`nonlocal\` permite modificar la variable capturada en lugar de crear una nueva local.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué recuerda una closure?',
                  options: ['Variables de su ámbito externo', 'Solo sus parámetros', 'La hora actual', 'El resultado de print'],
                  answerIndex: 0,
                  explanation: 'La closure captura variables del ámbito donde fue creada.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la palabra que modifica la variable capturada: ___ valor',
                  answer: 'nonlocal',
                  explanation: 'nonlocal apunta al ámbito externo de la closure.',
                },
              ],
            },
            {
              title: 'Decoradores',
              contentMarkdown: `## Envolver funciones

Un **decorador** recibe una función y devuelve otra que la envuelve. Añade comportamiento sin modificar el código original.

\`\`\`python
from functools import wraps

def registrar(funcion):
    @wraps(funcion)
    def envoltura(*args, **kwargs):
        print("inicio")
        resultado = funcion(*args, **kwargs)
        print("fin")
        return resultado
    return envoltura

@registrar
def saludar(nombre):
    print("Hola " + nombre)

saludar("Nova")
\`\`\`

\`@wraps\` conserva el nombre y la documentación de la función original. Los decoradores se usan para logging, permisos, caché y medición de tiempos.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace @wraps?',
                  options: ['Conserva metadatos de la función original', 'Borra la función', 'Crea un hilo', 'Convierte a JSON'],
                  answerIndex: 0,
                  explanation: 'wraps copia nombre, docstring y otros metadatos.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la aplicación del decorador: ___ registrar',
                  answer: '@',
                  explanation: 'El símbolo @ aplica el decorador a la función.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: decorador que avisa',
            instructions: 'Crea un decorador registrar que imprima inicio y fin alrededor de una función saludar que imprima Hola Nova.',
            starterCode: `from functools import wraps

def registrar(funcion):
    @wraps(funcion)
    def envoltura(*args, **kwargs):
        # inicio, llamada y fin.
        pass
    return envoltura

@registrar
def saludar():
    print("Hola Nova")

saludar()
`,
            solutionCode: `from functools import wraps

def registrar(funcion):
    @wraps(funcion)
    def envoltura(*args, **kwargs):
        print("inicio")
        resultado = funcion(*args, **kwargs)
        print("fin")
        return resultado
    return envoltura

@registrar
def saludar():
    print("Hola Nova")

saludar()
`,
            expectedOutput: 'inicio\nHola Nova\nfin',
          },
        },
        {
          key: 'py-functools',
          lessons: [
            {
              title: 'lru_cache y partial',
              contentMarkdown: `## Reutilizar resultados y fijar argumentos

\`lru_cache\` memoriza los resultados de una función pura. \`partial\` crea una versión de una función con algunos argumentos fijados.

\`\`\`python
from functools import lru_cache, partial

@lru_cache(maxsize=None)
def fibonacci(n):
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

doble = partial(pow, 2)
print(fibonacci(10))
print(doble(5))
\`\`\`

La caché solo es segura para funciones sin efectos secundarios. Si la función depende de la hora o de archivos, el resultado memorizado puede quedar obsoleto.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace lru_cache?',
                  options: ['Memoriza resultados', 'Ordena listas', 'Crea hilos', 'Lee archivos'],
                  answerIndex: 0,
                  explanation: 'lru_cache guarda resultados para evitar recalcular.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el decorador de caché: @___',
                  answer: 'lru_cache',
                  explanation: 'lru_cache se aplica como decorador.',
                },
              ],
            },
            {
              title: 'reduce y composición',
              contentMarkdown: `## Reducir una secuencia a un valor

\`reduce\` aplica una función acumuladora de izquierda a derecha. \`map\` y \`filter\` transforman y filtran; \`sorted\` acepta una clave.

\`\`\`python
from functools import reduce

numeros = [1, 2, 3, 4]
producto = reduce(lambda a, b: a * b, numeros)
print(producto)

heroes = [("Nova", 120), ("Lumen", 80)]
print(sorted(heroes, key=lambda h: h[1], reverse=True))
\`\`\`

\`reduce\` es potente pero puede ser menos legible que un bucle. Úsalo cuando la operación sea clara, como sumar o multiplicar.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace reduce?',
                  options: ['Reduce una secuencia a un solo valor', 'Elimina elementos', 'Crea un diccionario', 'Ordena'],
                  answerIndex: 0,
                  explanation: 'reduce acumula los elementos con una función.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la clave de ordenación: sorted(heroes, ___=lambda h: h[1])',
                  answer: 'key',
                  explanation: 'key indica qué valor usa sorted para ordenar.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: fibonacci con caché',
            instructions: 'Usa lru_cache para calcular fibonacci(10) y muestra el resultado.',
            starterCode: `from functools import lru_cache

@lru_cache(maxsize=None)
def fibonacci(n):
    # Caso base y recursión.
    return n

print(fibonacci(10))
`,
            solutionCode: `from functools import lru_cache

@lru_cache(maxsize=None)
def fibonacci(n):
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print(fibonacci(10))
`,
            expectedOutput: '55',
          },
        },
      ],
    },
    {
      key: 'py-tipado',
      levels: [
        {
          key: 'py-typing',
          lessons: [
            {
              title: 'Anotaciones de tipo',
              contentMarkdown: `## Tipos que documentan

Python no exige tipos, pero las anotaciones documentan la intención y permiten que editores y herramientas detecten errores. \`Optional\`, \`list[str]\` y \`dict[str, int]\` son habituales.

\`\`\`python
from typing import Optional

def saludar(nombre: str, veces: int = 1) -> str:
    return ("Hola " + nombre + " ") * veces

def buscar(id: int) -> Optional[str]:
    return None
\`\`\`

Las anotaciones no se aplican en tiempo de ejecución por sí solas. Para comprobarlas se usan herramientas como mypy o pyright.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué indica Optional[str]?',
                  options: ['Un string o None', 'Un string obligatorio', 'Una lista de strings', 'Un string vacío'],
                  answerIndex: 0,
                  explanation: 'Optional[str] equivale a str | None.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el tipo de retorno de una función que devuelve un entero: def f() -> ___',
                  answer: 'int',
                  explanation: 'La anotación -> int documenta el tipo de retorno.',
                },
              ],
            },
            {
              title: 'dataclasses',
              contentMarkdown: `## Clases de datos sin repetir código

\`@dataclass\` genera \`__init__\`, \`__repr__\` y \`__eq__\` a partir de los campos. Es ideal para entidades y valores pequeños.

\`\`\`python
from dataclasses import dataclass, field

@dataclass
class Heroe:
    nombre: str
    nivel: int = 1
    logros: list[str] = field(default_factory=list)

nova = Heroe("Nova")
nova.logros.append("primer-paso")
print(nova)
\`\`\`

Usa \`field(default_factory=list)\` para listas: un valor por defecto mutable se compartiría entre instancias. Para datos inmutables, \`frozen=True\` convierte la clase en hashable.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué genera @dataclass automáticamente?',
                  options: ['__init__ y __repr__', 'Una base de datos', 'Un servidor web', 'Hilos'],
                  answerIndex: 0,
                  explanation: 'dataclass genera constructor, representación e igualdad.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la fábrica para una lista por defecto: field(default_factory=___)',
                  answer: 'list',
                  explanation: 'default_factory=list crea una lista nueva por instancia.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: héroe como dataclass',
            instructions: 'Crea un dataclass Heroe con nombre y nivel, instancia Nova de nivel 3 y muestra Nova 3.',
            starterCode: `from dataclasses import dataclass

@dataclass
class Heroe:
    # Campos nombre y nivel.
    pass

nova = Heroe("Nova", 3)
print(nova.nombre, nova.nivel)
`,
            solutionCode: `from dataclasses import dataclass

@dataclass
class Heroe:
    nombre: str
    nivel: int = 1

nova = Heroe("Nova", 3)
print(nova.nombre, nova.nivel)
`,
            expectedOutput: 'Nova 3',
          },
        },
        {
          key: 'py-pruebas',
          lessons: [
            {
              title: 'asserts y pruebas',
              contentMarkdown: `## Comprobar comportamiento

Un \`assert\` verifica una condición y lanza \`AssertionError\` si falla. Es la base de las pruebas unitarias. El patrón **AAA** organiza cada prueba: preparar, actuar y comprobar.

\`\`\`python
def sumar(a, b):
    return a + b

assert sumar(2, 3) == 5
assert sumar(-1, 1) == 0

print("OK")
\`\`\`

Prueba casos normales, bordes y errores esperados. Un test debe fallar por una razón clara y no depender de otro test.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué excepción lanza un assert falso?',
                  options: ['ValueError', 'AssertionError', 'TypeError', 'TestError'],
                  answerIndex: 1,
                  explanation: 'assert lanza AssertionError cuando la condición es falsa.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el patrón de prueba: Arrange, Act, ___',
                  answer: 'Assert',
                  explanation: 'El último paso comprueba el resultado.',
                },
              ],
            },
            {
              title: 'Entornos y organización',
              contentMarkdown: `## Proyectos reproducibles

Un **entorno virtual** aísla las dependencias de cada proyecto. \`requirements.txt\` o \`pyproject.toml\` documentan lo necesario para reproducirlo.

\`\`\`bash
python -m venv .venv
.venv\\Scripts\\activate
pip install pytest
pytest
\`\`\`

Organiza el código en módulos pequeños y las pruebas en una carpeta \`tests/\`. Una prueba debe poder ejecutarse sola y no depender del orden de las demás.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Para qué sirve un entorno virtual?',
                  options: ['Aislar dependencias del proyecto', 'Acelerar Python', 'Crear interfaces', 'Compilar C#'],
                  answerIndex: 0,
                  explanation: 'El entorno virtual separa las librerías de cada proyecto.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el módulo que crea un entorno virtual: python -m ___ .venv',
                  answer: 'venv',
                  explanation: 'venv crea entornos virtuales en la biblioteca estándar.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: primera prueba',
            instructions: 'Define sumar(a,b), comprueba con assert que sumar(2,3)==5 y muestra OK.',
            starterCode: `def sumar(a, b):
    return a + b

# Comprueba el resultado y muestra OK.
`,
            solutionCode: `def sumar(a, b):
    return a + b

assert sumar(2, 3) == 5
print("OK")
`,
            expectedOutput: 'OK',
          },
        },
      ],
    },
    {
      key: 'py-async',
      levels: [
        {
          key: 'py-asyncio',
          lessons: [
            {
              title: 'async y await',
              contentMarkdown: `## Concurrencia cooperativa

\`async def\` define una corrutina. \`await\` pausa la corrutina y devuelve el control al bucle de eventos, permitiendo que otras tareas avancen mientras espera.

\`\`\`python
import asyncio

async def descargar():
    print("inicio")
    await asyncio.sleep(0.1)
    print("fin")

asyncio.run(descargar())
\`\`\`

\`asyncio.run\` inicia el bucle de eventos y ejecuta la corrutina principal. No uses \`time.sleep\` dentro de async: bloquea todo el bucle.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace await?',
                  options: ['Bloquea el proceso', 'Pausa la corrutina sin bloquear el bucle', 'Crea un hilo', 'Cancela la tarea'],
                  answerIndex: 1,
                  explanation: 'await cede el control al bucle de eventos mientras espera.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la función que ejecuta una corrutina: asyncio.___(main())',
                  answer: 'run',
                  explanation: 'asyncio.run inicia el bucle y ejecuta la corrutina.',
                },
              ],
            },
            {
              title: 'gather y tareas',
              contentMarkdown: `## Varias corrutinas a la vez

\`asyncio.gather\` ejecuta varias corrutinas concurrentemente y devuelve sus resultados en orden. \`create_task\` programa una corrutina para que empiece cuanto antes.

\`\`\`python
import asyncio

async def tarea(nombre, segundos):
    await asyncio.sleep(segundos)
    return nombre

async def main():
    resultados = await asyncio.gather(
        tarea("A", 0.2),
        tarea("B", 0.1),
    )
    print(resultados)

asyncio.run(main())
\`\`\`

El tiempo total es el de la tarea más lenta, no la suma, porque las esperas se solapan. La concurrencia no significa paralelismo de CPU.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace asyncio.gather?',
                  options: ['Ejecuta corrutinas concurrentemente', 'Cancela tareas', 'Crea un hilo', 'Borra el bucle'],
                  answerIndex: 0,
                  explanation: 'gather espera varias corrutinas y reúne sus resultados.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la espera no bloqueante: await asyncio.___(0.1)',
                  answer: 'sleep',
                  explanation: 'asyncio.sleep pausa la corrutina sin bloquear el bucle.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: dos corrutinas',
            instructions: 'Con asyncio.gather ejecuta dos corrutinas que devuelvan 20 y 22, y muestra la suma.',
            starterCode: `import asyncio

async def valor(n):
    await asyncio.sleep(0.01)
    return n

async def main():
    # Ejecuta ambas y suma.
    pass

asyncio.run(main())
`,
            solutionCode: `import asyncio

async def valor(n):
    await asyncio.sleep(0.01)
    return n

async def main():
    a, b = await asyncio.gather(valor(20), valor(22))
    print(a + b)

asyncio.run(main())
`,
            expectedOutput: '42',
          },
        },
        {
          key: 'py-concurrencia',
          lessons: [
            {
              title: 'Threads y colas',
              contentMarkdown: `## Concurrencia con hilos

Los hilos comparten memoria y son útiles para esperas de entrada/salida. \`queue.Queue\` permite comunicarlos de forma segura sin locks manuales.

\`\`\`python
import threading
import queue

cola = queue.Queue()

def productor():
    for n in range(3):
        cola.put(n)
    cola.put(None)

def consumidor():
    while True:
        valor = cola.get()
        if valor is None:
            break
        print(valor)

hilo = threading.Thread(target=consumidor)
hilo.start()
productor()
hilo.join()
\`\`\`

El \`GIL\` limita el paralelismo de CPU en CPython. Para cálculo pesado usa \`multiprocessing\`; para esperas, hilos o asyncio.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué estructura comunica hilos de forma segura?',
                  options: ['queue.Queue', 'list sin locks', 'print', 'un archivo global'],
                  answerIndex: 0,
                  explanation: 'Queue está diseñada para comunicación entre hilos.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la espera del hilo: hilo.___()',
                  answer: 'join',
                  explanation: 'join espera a que el hilo termine.',
                },
              ],
            },
            {
              title: 'Procesos y paralelismo real',
              contentMarkdown: `## Varios núcleos

\`multiprocessing\` crea procesos separados con su propia memoria. Cada proceso puede usar un núcleo distinto, evitando el GIL, a cambio de más coste de arranque y comunicación.

\`\`\`python
from multiprocessing import Pool

def cuadrado(n):
    return n * n

if __name__ == "__main__":
    with Pool(2) as pool:
        print(pool.map(cuadrado, [1, 2, 3]))
\`\`\`

El bloque \`if __name__ == "__main__"\` es obligatorio en Windows para evitar que los procesos se creen en bucle al importar el módulo.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué permite multiprocessing que threading no?',
                  options: ['Paralelismo real de CPU', 'Leer archivos', 'Usar print', 'Crear listas'],
                  answerIndex: 0,
                  explanation: 'Los procesos separados evitan la limitación del GIL.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la protección necesaria en Windows: if __name__ == "__main__": → if __name__ == "___(__)":',
                  answer: 'main',
                  explanation: '__main__ evita ejecutar el arranque al importar.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: hilo que suma',
            instructions: 'Usa threading.Thread para calcular 20+22 en un hilo y muestra el resultado desde el hilo.',
            starterCode: `import threading

def sumar():
    # Muestra 20 + 22.
    pass

hilo = threading.Thread(target=sumar)
hilo.start()
hilo.join()
`,
            solutionCode: `import threading

def sumar():
    print(20 + 22)

hilo = threading.Thread(target=sumar)
hilo.start()
hilo.join()
`,
            expectedOutput: '42',
          },
        },
      ],
    },
    {
      key: 'py-hexagonal',
      levels: [
        {
          key: 'py-hex-puertos',
          lessons: [
            {
              title: 'Puertos y adaptadores en Python',
              contentMarkdown: `## El dominio no conoce la infraestructura

En arquitectura hexagonal, el dominio define **puertos** (interfaces o protocols) y la infraestructura ofrece **adaptadores**. Python permite describir el puerto con \`Protocol\` sin obligar a heredar.

\`\`\`python
from typing import Protocol

class RepositorioHeroes(Protocol):
    def buscar(self, id: int) -> str:
        ...

class RepositorioMemoria:
    def __init__(self):
        self.datos = {1: "Nova"}

    def buscar(self, id: int) -> str:
        return self.datos.get(id, "")
\`\`\`

El caso de uso recibe cualquier objeto que cumpla el protocolo. Cambiar de memoria a MySQL no cambia las reglas del juego.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué es un puerto?',
                  options: ['Una interfaz que expresa una necesidad del dominio', 'Una tabla', 'Un controlador', 'Un archivo de configuración'],
                  answerIndex: 0,
                  explanation: 'El puerto define el contrato que la infraestructura implementa.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el protocolo que declara la búsqueda: class RepositorioHeroes(___)',
                  answer: 'Protocol',
                  explanation: 'Protocol define un contrato estructural.',
                },
              ],
            },
            {
              title: 'Adaptadores intercambiables',
              contentMarkdown: `## La misma regla, distintas fuentes

Un adaptador de memoria sirve para pruebas; uno SQL para producción. Ambos implementan el mismo método y devuelven el mismo tipo.

\`\`\`python
class RepositorioSql:
    def buscar(self, id: int) -> str:
        # Aquí iría la consulta real.
        return "Nova"

def saludar(repo, id: int) -> str:
    return "Hola " + repo.buscar(id)
\`\`\`

La función \`saludar\` no sabe qué repositorio recibe. Esa es la inversión de dependencias: el código de aplicación depende de la abstracción, no del detalle.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Quién implementa un puerto?',
                  options: ['Un adaptador', 'La entidad', 'El usuario', 'El compilador'],
                  answerIndex: 0,
                  explanation: 'Los adaptadores conectan el dominio con el exterior.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la llamada al puerto: return "Hola " + repo.___(id)',
                  answer: 'buscar',
                  explanation: 'El caso de uso llama al método declarado por el puerto.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: puerto y adaptador',
            instructions: 'Define un Protocol Repositorio con buscar(id) y un adaptador en memoria que devuelva Nova. Muestra el nombre.',
            starterCode: `from typing import Protocol

class Repositorio(Protocol):
    def buscar(self, id: int) -> str:
        ...

class RepositorioMemoria:
    def buscar(self, id: int) -> str:
        # Devuelve Nova.
        return ""

repo: Repositorio = RepositorioMemoria()
print(repo.buscar(1))
`,
            solutionCode: `from typing import Protocol

class Repositorio(Protocol):
    def buscar(self, id: int) -> str:
        ...

class RepositorioMemoria:
    def buscar(self, id: int) -> str:
        return "Nova"

repo: Repositorio = RepositorioMemoria()
print(repo.buscar(1))
`,
            expectedOutput: 'Nova',
          },
        },
        {
          key: 'py-hex-casos',
          lessons: [
            {
              title: 'Casos de uso',
              contentMarkdown: `## Coordinar sin saber los detalles

Un caso de uso recibe puertos por constructor y ejecuta una acción del sistema. No contiene SQL ni HTTP; solo coordina dominio y puertos.

\`\`\`python
class CompletarNivel:
    def __init__(self, repositorio):
        self.repositorio = repositorio

    def ejecutar(self, heroe_id: int, xp: int):
        heroe = self.repositorio.buscar(heroe_id)
        heroe.ganar_xp(xp)
        self.repositorio.guardar(heroe)
\`\`\`

El caso de uso se prueba con un repositorio falso. La prueba es rápida y no necesita infraestructura.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué recibe un caso de uso para persistir?',
                  options: ['Un puerto o repositorio abstracto', 'Una conexión MySQL', 'Un archivo CSV', 'Un controlador'],
                  answerIndex: 0,
                  explanation: 'El caso de uso depende de una abstracción.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método principal del caso de uso: def ___(self, id, xp):',
                  answer: 'ejecutar',
                  explanation: 'ejecutar es el nombre habitual de la acción.',
                },
              ],
            },
            {
              title: 'Pruebas con dobles',
              contentMarkdown: `## Aislar la lógica

Un **doble** implementa el mismo protocolo que el adaptador real, pero guarda en memoria o registra llamadas. Así pruebas el caso de uso sin base de datos.

\`\`\`python
class RepositorioFalso:
    def __init__(self):
        self.guardado = None

    def buscar(self, id: int) -> str:
        return "Test"

    def guardar(self, valor) -> None:
        self.guardado = valor
\`\`\`

La prueba crea el falso, ejecuta el caso de uso y comprueba el estado. Sin red, sin esperas y sin datos compartidos entre pruebas.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué es un doble de prueba?',
                  options: ['Una implementación falsa de un puerto', 'Una copia de MySQL', 'Un segundo servidor', 'Una excepción'],
                  answerIndex: 0,
                  explanation: 'El doble cumple el contrato para aislar la prueba.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que guarda en el falso: def ___(self, valor): self.guardado = valor',
                  answer: 'guardar',
                  explanation: 'El doble implementa el mismo método que el adaptador real.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: caso de uso con doble',
            instructions: 'Crea un caso de uso Saludar que reciba un saludo con nombre() y muestre Hola Nova usando un doble.',
            starterCode: `class SaludoFalso:
    def nombre(self) -> str:
        return "Nova"

class CasoSaludar:
    def __init__(self, saludo):
        self.saludo = saludo

    def ejecutar(self):
        # Muestra Hola + nombre.
        pass

CasoSaludar(SaludoFalso()).ejecutar()
`,
            solutionCode: `class SaludoFalso:
    def nombre(self) -> str:
        return "Nova"

class CasoSaludar:
    def __init__(self, saludo):
        self.saludo = saludo

    def ejecutar(self):
        print("Hola " + self.saludo.nombre())

CasoSaludar(SaludoFalso()).ejecutar()
`,
            expectedOutput: 'Hola Nova',
          },
        },
      ],
    },
    {
      key: 'py-clean',
      levels: [
        {
          key: 'py-clean-dependencias',
          lessons: [
            {
              title: 'La regla de dependencia',
              contentMarkdown: `## Las flechas apuntan al centro

En **Clean Architecture**, entidades y casos de uso están en el centro. Controladores, repositorios y frameworks están fuera. Las capas externas dependen de las internas, nunca al revés.

\`\`\`python
class Heroe:
    def __init__(self, xp: int = 0):
        self._xp = xp

    @property
    def xp(self) -> int:
        return self._xp

    def ganar(self, cantidad: int) -> None:
        self._xp += cantidad

class HeroeRepository(Protocol):
    def guardar(self, heroe: Heroe) -> None:
        ...
\`\`\`

El dominio no importa MySQL ni Flask. Define el puerto y deja que la infraestructura lo implemente.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Hacia dónde apuntan las dependencias en Clean Architecture?',
                  options: ['Hacia el dominio', 'Hacia la base de datos', 'Hacia el controlador', 'Hacia fuera'],
                  answerIndex: 0,
                  explanation: 'Las capas externas dependen de las internas.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el protocolo de persistencia: class HeroeRepository(___)',
                  answer: 'Protocol',
                  explanation: 'Protocol define el contrato del puerto.',
                },
              ],
            },
            {
              title: 'Entidades que se protegen',
              contentMarkdown: `## Reglas cerca de los datos

Una entidad encapsula invariantes. Si el nivel debe estar entre 1 y 99, la entidad lo garantiza aunque el controlador se equivoque.

\`\`\`python
class Nivel:
    def __init__(self, valor: int):
        self._valor = max(1, min(99, valor))

    @property
    def valor(self) -> int:
        return self._valor

    def subir(self) -> None:
        if self._valor < 99:
            self._valor += 1
\`\`\`

Las reglas viven con los datos que protegen. El controlador traduce HTTP; el caso de uso coordina; la entidad decide qué es válido.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Dónde viven las invariantes?',
                  options: ['En la entidad', 'En el HTML', 'En el controlador', 'En MySQL'],
                  answerIndex: 0,
                  explanation: 'La entidad protege su propio estado.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el límite: max(1, ___(99, valor))',
                  answer: 'min',
                  explanation: 'min(99, valor) limita el valor máximo a 99.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: entidad protegida',
            instructions: 'Crea una entidad Nivel que limite el valor entre 1 y 99 en el constructor. Muestra Nivel(150).valor.',
            starterCode: `class Nivel:
    def __init__(self, valor: int):
        # Limita entre 1 y 99.
        self._valor = valor

    @property
    def valor(self) -> int:
        return self._valor

print(Nivel(150).valor)
`,
            solutionCode: `class Nivel:
    def __init__(self, valor: int):
        self._valor = max(1, min(99, valor))

    @property
    def valor(self) -> int:
        return self._valor

print(Nivel(150).valor)
`,
            expectedOutput: '99',
          },
        },
        {
          key: 'py-clean-composicion',
          lessons: [
            {
              title: 'Adaptadores y controladores',
              contentMarkdown: `## Traducir el exterior

Un controlador recibe una petición, valida el formato y llama al caso de uso. Un repositorio traduce entre objetos y filas. Ninguno contiene reglas de negocio.

\`\`\`python
class HeroeController:
    def __init__(self, caso):
        self.caso = caso

    def completar(self, id: int) -> None:
        self.caso.ejecutar(id, 20)
\`\`\`

El controlador es un adaptador de entrada; el repositorio, uno de salida. Ambos se pueden reemplazar y probar por separado.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué contiene un controlador?',
                  options: ['Traducción de entrada y llamada al caso de uso', 'Reglas de negocio', 'Consultas SQL', 'La configuración de la base de datos'],
                  answerIndex: 0,
                  explanation: 'El controlador adapta la entrada y delega.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la llamada al caso de uso: self.caso.___(id, 20)',
                  answer: 'ejecutar',
                  explanation: 'El controlador invoca el método del caso de uso.',
                },
              ],
            },
            {
              title: 'Raíz de composición',
              contentMarkdown: `## Unir las piezas al arrancar

La **raíz de composición** crea las implementaciones concretas y las inyecta. Es el único lugar que conoce todas las clases.

\`\`\`python
repo = RepositorioSql()
caso = CompletarNivel(repo)
controller = HeroeController(caso)
controller.completar(1)
\`\`\`

Cambiar MySQL por memoria es cambiar una línea en el arranque. El resto del sistema sigue igual porque depende de abstracciones.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Dónde se conectan las implementaciones concretas?',
                  options: ['En la raíz de composición', 'En el dominio', 'En cada entidad', 'En el HTML'],
                  answerIndex: 0,
                  explanation: 'La raíz de composición arma el grafo de dependencias.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena el arranque de las piezas.',
                  pieces: [
                    'repo = RepositorioSql()',
                    'caso = CompletarNivel(repo)',
                    'controller = HeroeController(caso)',
                  ],
                  explanation: 'Primero el adaptador, luego el caso de uso y al final el controlador.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: composición final',
            instructions: 'Crea un saludo con nombre(), un adaptador que devuelva Nova y un caso de uso. En el arranque compón las piezas y muestra Hola Nova.',
            starterCode: `class SaludoReal:
    def nombre(self) -> str:
        return "Nova"

class CasoSaludar:
    def __init__(self, saludo):
        self.saludo = saludo

    def ejecutar(self):
        print("Hola " + self.saludo.nombre())

# Compón las piezas y ejecuta.
`,
            solutionCode: `class SaludoReal:
    def nombre(self) -> str:
        return "Nova"

class CasoSaludar:
    def __init__(self, saludo):
        self.saludo = saludo

    def ejecutar(self):
        print("Hola " + self.saludo.nombre())

saludo = SaludoReal()
caso = CasoSaludar(saludo)
caso.ejecutar()
`,
            expectedOutput: 'Hola Nova',
          },
        },
      ],
    },
  ],
};
