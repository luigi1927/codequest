export default {
  modules: [
    {
      key: 'cs-genericos',
      levels: [
        {
          key: 'cs-genericos-restricciones',
          lessons: [
            {
              title: 'Clases y métodos genéricos',
              contentMarkdown: `## Un molde para muchos tipos

Los **genéricos** permiten escribir código una vez y usarlo con distintos tipos sin perder seguridad. \`List<T>\` es genérico: T es el tipo que eliges al crear la lista.

\`\`\`csharp
class Caja<T>
{
    public T Contenido { get; set; }

    public Caja(T contenido)
    {
        Contenido = contenido;
    }
}

Caja<int> numeros = new Caja<int>(42);
Caja<string> texto = new Caja<string>("Nova");
\`\`\`

El compilador genera código específico para cada tipo y revisa los errores en tiempo de compilación. Evita repetir la misma clase para \`int\`, \`string\` y \`Heroe\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué ventaja principal aportan los genéricos?',
                  options: ['Reutilización con seguridad de tipos', 'Más memoria', 'Ejecución más lenta', 'Evitar clases'],
                  answerIndex: 0,
                  explanation: 'Escribes una vez y el compilador comprueba el tipo concreto.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el parámetro de tipo: class Caja<___> { ... }',
                  answer: 'T',
                  explanation: 'T es el nombre convencional del parámetro de tipo.',
                },
              ],
            },
            {
              title: 'Restricciones con where',
              contentMarkdown: `## Limitar lo que T puede ser

Sin restricciones, T puede ser cualquier tipo y solo puedes usar lo que todos comparten. \`where\` exige capacidades concretas: \`class\`, \`struct\`, \`new()\` o una interfaz.

\`\`\`csharp
static T Mayor<T>(T a, T b) where T : IComparable<T>
{
    return a.CompareTo(b) >= 0 ? a : b;
}

Console.WriteLine(Mayor(7, 3));
Console.WriteLine(Mayor("z", "a"));
\`\`\`

La restricción \`IComparable<T>\` permite llamar a \`CompareTo\`. Si intentas usar un tipo que no la implementa, el compilador avisa antes de ejecutar.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Para qué sirve where T : class?',
                  options: ['Permite solo tipos referencia', 'Permite solo números', 'Crea una clase', 'Convierte T en string'],
                  answerIndex: 0,
                  explanation: 'La restricción class limita T a tipos de referencia.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la restricción que exige comparabilidad: where T : ___<T>',
                  answer: 'IComparable',
                  explanation: 'IComparable<T> aporta el método CompareTo.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: el mayor genérico',
            instructions: 'Crea un método genérico Mayor<T> con restricción IComparable<T> y muestra el mayor entre 12 y 30.',
            starterCode: `using System;

class Program
{
    static T Mayor<T>(T a, T b) where T : IComparable<T>
    {
        // Devuelve el mayor.
        return a;
    }

    static void Main()
    {
        Console.WriteLine(Mayor(12, 30));
    }
}`,
            solutionCode: `using System;

class Program
{
    static T Mayor<T>(T a, T b) where T : IComparable<T>
    {
        if (a.CompareTo(b) >= 0)
        {
            return a;
        }
        return b;
    }

    static void Main()
    {
        Console.WriteLine(Mayor(12, 30));
    }
}`,
            expectedOutput: '30',
          },
        },
        {
          key: 'cs-delegates',
          lessons: [
            {
              title: 'Funciones como valores',
              contentMarkdown: `## Delegados: pasar comportamiento

Un **delegado** es un tipo que representa un método. \`Func<...>\` devuelve un valor y \`Action<...>\` no devuelve nada. Las **lambdas** son funciones cortas escritas en el lugar.

\`\`\`csharp
Func<int, int> doble = x => x * 2;
Action<string> saludar = nombre => Console.WriteLine("Hola " + nombre);

Console.WriteLine(doble(5)); // 10
saludar("Nova");
\`\`\`

Pasar funciones permite crear código configurable: un método puede recibir la operación que debe aplicar. Es la base de LINQ, los eventos y muchos patrones de diseño.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué delegado devuelve un valor?',
                  options: ['Action', 'Func', 'void', 'Event'],
                  answerIndex: 1,
                  explanation: 'Func tiene un tipo de retorno; Action no devuelve nada.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la lambda que duplica: Func<int,int> doble = x => x ___ 2;',
                  answer: '*',
                  explanation: 'La lambda multiplica x por 2.',
                },
              ],
            },
            {
              title: 'Eventos y suscriptores',
              contentMarkdown: `## Avisar cuando algo ocurre

Un **evento** permite que un objeto avise a otros sin conocerlos. Los suscriptores se apuntan con \`+=\` y se dan de baja con \`-=\`. El evento solo puede dispararse desde la clase que lo declara.

\`\`\`csharp
class Juego
{
    public event Action<string> NivelCompletado;

    public void CompletarNivel(string nombre)
    {
        if (NivelCompletado != null)
        {
            NivelCompletado(nombre);
        }
    }
}

Juego juego = new Juego();
juego.NivelCompletado += nombre => Console.WriteLine("¡" + nombre + " listo!");
juego.CompletarNivel("Bosque");
\`\`\`

Comprobar \`null\` evita una excepción cuando nadie escucha. Los eventos desacoplan al emisor de los receptores y son comunes en interfaces y motores de juego.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué operador suscribe un manejador a un evento?',
                  options: ['=', '+=', '=>', '++'],
                  answerIndex: 1,
                  explanation: '+= añade un suscriptor al evento.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena la suscripción y el disparo del evento.',
                  pieces: [
                    'juego.NivelCompletado += nombre => Console.WriteLine(nombre);',
                    'juego.CompletarNivel("Bosque");',
                  ],
                  explanation: 'Primero se suscribe el manejador y después se dispara el evento.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: función configurable',
            instructions: 'Declara Func<int,int> triplicar = x => x * 3 y muestra el resultado de triplicar(7).',
            starterCode: `using System;

class Program
{
    static void Main()
    {
        // Declara la función y muestra el resultado.
    }
}`,
            solutionCode: `using System;

class Program
{
    static void Main()
    {
        Func<int, int> triplicar = x => x * 3;
        Console.WriteLine(triplicar(7));
    }
}`,
            expectedOutput: '21',
          },
        },
      ],
    },
    {
      key: 'cs-linq',
      levels: [
        {
          key: 'cs-linq-esencial',
          lessons: [
            {
              title: 'Filtrar, transformar y ordenar',
              contentMarkdown: `## Consultas declarativas

LINQ permite decir **qué** quieres en vez de escribir cada bucle. \`Where\` filtra, \`Select\` transforma, \`OrderBy\` ordena y \`Sum\` agrega.

\`\`\`csharp
using System.Linq;

int[] numeros = { 5, 2, 8, 1, 9 };
var pares = numeros.Where(n => n % 2 == 0);
var cuadrados = numeros.Select(n => n * n);
var ordenados = numeros.OrderBy(n => n);

Console.WriteLine(pares.Sum());       // 10
Console.WriteLine(ordenados.First()); // 1
\`\`\`

Las consultas se pueden encadenar y se leen de izquierda a derecha. \`First\` lanza excepción si no hay elementos; \`FirstOrDefault\` devuelve el valor por defecto.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método transforma cada elemento?',
                  options: ['Where', 'Select', 'OrderBy', 'Any'],
                  answerIndex: 1,
                  explanation: 'Select aplica una función a cada elemento.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el filtro de pares: numeros.___(n => n % 2 == 0)',
                  answer: 'Where',
                  explanation: 'Where conserva solo los elementos que cumplen la condición.',
                },
              ],
            },
            {
              title: 'Agregados y consultas útiles',
              contentMarkdown: `## Responder preguntas sobre los datos

LINQ tiene operaciones para casi cualquier pregunta: \`Any\` dice si existe al menos uno, \`All\` si todos cumplen, \`Count\` cuenta, \`Max\` y \`Min\` buscan extremos.

\`\`\`csharp
string[] nombres = { "Nova", "Lumen", "Zed" };

bool hayCortos = nombres.Any(n => n.Length <= 3);
bool todosLargos = nombres.All(n => n.Length > 5);
int cantidad = nombres.Count(n => n.StartsWith("N"));

Console.WriteLine(hayCortos);   // True
Console.WriteLine(todosLargos); // False
\`\`\`

Usa \`Count()\` con condición en vez de filtrar y luego contar. Para listas muy grandes, piensa en el costo: cada operación recorre la secuencia salvo que la consulta se componga de forma perezosa.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método indica si todos los elementos cumplen una condición?',
                  options: ['Any', 'All', 'Every', 'Contains'],
                  answerIndex: 1,
                  explanation: 'All devuelve true solo si todos cumplen.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que comprueba si existe al menos uno: nombres.___(n => n.Length > 4)',
                  answer: 'Any',
                  explanation: 'Any devuelve true si al menos un elemento cumple.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: suma de cuadrados pares',
            instructions: 'Con LINQ, filtra los números pares de {1,2,3,4,5,6}, eleva cada uno al cuadrado y muestra la suma.',
            starterCode: `using System;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] numeros = { 1, 2, 3, 4, 5, 6 };
        // Filtra, transforma y suma.
    }
}`,
            solutionCode: `using System;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] numeros = { 1, 2, 3, 4, 5, 6 };
        int suma = numeros.Where(n => n % 2 == 0).Select(n => n * n).Sum();
        Console.WriteLine(suma);
    }
}`,
            expectedOutput: '56',
          },
        },
        {
          key: 'cs-linq-avanzado',
          lessons: [
            {
              title: 'Agrupar y unir datos',
              contentMarkdown: `## Consultas que relacionan colecciones

\`GroupBy\` agrupa por una clave y \`Join\` cruza dos colecciones por un identificador. Son las operaciones que usamos a diario con datos de usuarios, pedidos o niveles.

\`\`\`csharp
var heroes = new[] {
    new { Nombre = "Nova", Equipo = "Luz" },
    new { Nombre = "Zed", Equipo = "Luz" },
    new { Nombre = "Lumen", Equipo = "Sombra" }
};

var grupos = heroes.GroupBy(h => h.Equipo);
foreach (var grupo in grupos)
{
    Console.WriteLine(grupo.Key + ": " + grupo.Count());
}
\`\`\`

Cada grupo tiene \`Key\` y es una secuencia de elementos. \`Join\` recibe las dos secuencias, la clave de cada una y cómo combinar los resultados.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué propiedad contiene la clave de un grupo en GroupBy?',
                  options: ['Name', 'Key', 'Id', 'Group'],
                  answerIndex: 1,
                  explanation: 'Cada grupo expone su clave en la propiedad Key.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que agrupa por equipo: heroes.___(h => h.Equipo)',
                  answer: 'GroupBy',
                  explanation: 'GroupBy crea un grupo por cada valor distinto de la clave.',
                },
              ],
            },
            {
              title: 'Extensiones, yield y evaluación perezosa',
              contentMarkdown: `## Crear tus propias secuencias

Un **método de extensión** añade funcionalidad a un tipo existente sin modificarlo. \`yield return\` crea un iterador que produce valores bajo demanda.

\`\`\`csharp
static class Numeros
{
    public static IEnumerable<int> Hasta(this int limite)
    {
        for (int i = 1; i <= limite; i++)
        {
            yield return i;
        }
    }
}

foreach (int n in 4.Hasta())
{
    Console.WriteLine(n);
}
\`\`\`

La evaluación es **perezosa**: el bucle de \`Hasta\` no se ejecuta hasta que alguien recorre la secuencia. Esto permite trabajar con secuencias infinitas o muy grandes sin guardarlas completas en memoria.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace yield return?',
                  options: ['Devuelve y termina el método', 'Produce un valor y pausa el iterador', 'Crea un array', 'Lanza una excepción'],
                  answerIndex: 1,
                  explanation: 'yield return entrega un valor y continúa en la siguiente iteración.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el tipo de retorno de un iterador: static IEnumerable<int> Hasta(this int n) → ___ return i;',
                  answer: 'yield',
                  explanation: 'yield return produce cada elemento de la secuencia.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: secuencia perezosa',
            instructions: 'Crea un método de extensión Hasta que produzca números del 1 al límite con yield return. Suma los números de 5.Hasta() y muestra el total.',
            starterCode: `using System;
using System.Collections.Generic;
using System.Linq;

static class Numeros
{
    public static IEnumerable<int> Hasta(this int limite)
    {
        // Usa yield return.
    }
}

class Program
{
    static void Main()
    {
        Console.WriteLine(5.Hasta().Sum());
    }
}`,
            solutionCode: `using System;
using System.Collections.Generic;
using System.Linq;

static class Numeros
{
    public static IEnumerable<int> Hasta(this int limite)
    {
        for (int i = 1; i <= limite; i++)
        {
            yield return i;
        }
    }
}

class Program
{
    static void Main()
    {
        Console.WriteLine(5.Hasta().Sum());
    }
}`,
            expectedOutput: '15',
          },
        },
      ],
    },
    {
      key: 'cs-errores',
      levels: [
        {
          key: 'cs-excepciones',
          lessons: [
            {
              title: 'try, catch y finally',
              contentMarkdown: `## Cuando algo sale mal

Una **excepción** interrumpe el flujo normal. \`try\` protege el código, \`catch\` maneja el error y \`finally\` se ejecuta siempre, haya error o no.

\`\`\`csharp
try
{
    int resultado = 10 / int.Parse("0");
    Console.WriteLine(resultado);
}
catch (DivideByZeroException)
{
    Console.WriteLine("No se puede dividir entre cero");
}
catch (FormatException)
{
    Console.WriteLine("El texto no es un número");
}
finally
{
    Console.WriteLine("Fin del intento");
}
\`\`\`

Captura solo las excepciones que sabes manejar. Un \`catch (Exception)\` genérico puede ocultar errores graves. Para lanzar una usa \`throw new ArgumentException("mensaje")\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué bloque se ejecuta siempre?',
                  options: ['try', 'catch', 'finally', 'throw'],
                  answerIndex: 2,
                  explanation: 'finally se ejecuta tanto si hubo error como si no.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el bloque que maneja el error: ___ (FormatException) { ... }',
                  answer: 'catch',
                  explanation: 'catch recibe la excepción y decide qué hacer.',
                },
              ],
            },
            {
              title: 'Excepciones propias y filtros',
              contentMarkdown: `## Errores con significado

Puedes crear excepciones propias heredando de \`Exception\`. Sirven para expresar reglas del dominio que no encajan en las excepciones estándar.

\`\`\`csharp
class NivelBloqueadoException : Exception
{
    public NivelBloqueadoException(string mensaje) : base(mensaje) { }
}

try
{
    throw new NivelBloqueadoException("Completa el nivel 1");
}
catch (NivelBloqueadoException ex)
{
    Console.WriteLine(ex.Message);
}
\`\`\`

Los **filtros** añaden una condición al catch: \`catch (Exception ex) when (ex.Message.Contains("nivel"))\`. Úsalos para manejar solo los casos esperados y dejar que el resto suba.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿De qué clase debe heredar una excepción personalizada?',
                  options: ['Object', 'Exception', 'Error', 'Throwable'],
                  answerIndex: 1,
                  explanation: 'En .NET las excepciones heredan de System.Exception.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la palabra que lanza la excepción: ___ new NivelBloqueadoException("...");',
                  answer: 'throw',
                  explanation: 'throw inicia la propagación de la excepción.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: división segura',
            instructions: 'Intenta dividir 10 entre 0 dentro de try/catch y muestra No se puede dividir entre cero.',
            starterCode: `using System;

class Program
{
    static void Main()
    {
        // Usa try/catch para la división.
    }
}`,
            solutionCode: `using System;

class Program
{
    static void Main()
    {
        try
        {
            int resultado = 10 / int.Parse("0");
            Console.WriteLine(resultado);
        }
        catch (DivideByZeroException)
        {
            Console.WriteLine("No se puede dividir entre cero");
        }
    }
}`,
            expectedOutput: 'No se puede dividir entre cero',
          },
        },
        {
          key: 'cs-idisposable',
          lessons: [
            {
              title: 'IDisposable y using',
              contentMarkdown: `## Liberar lo que no es memoria

Archivos, conexiones y flujos usan recursos del sistema que el recolector de basura no libera de inmediato. \`IDisposable\` define \`Dispose()\` para cerrarlos de forma determinista.

\`\`\`csharp
class Recurso : IDisposable
{
    public void Usar() { Console.WriteLine("usando"); }
    public void Dispose() { Console.WriteLine("cerrado"); }
}

using (Recurso r = new Recurso())
{
    r.Usar();
}
\`\`\`

\`using\` llama a \`Dispose\` al salir del bloque, incluso si hay una excepción. Es el equivalente a \`try/finally\` pero más corto y difícil de olvidar.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método define IDisposable?',
                  options: ['Close', 'Dispose', 'Free', 'Release'],
                  answerIndex: 1,
                  explanation: 'IDisposable exige implementar Dispose().',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el bloque que libera el recurso: ___ (Recurso r = new Recurso()) { ... }',
                  answer: 'using',
                  explanation: 'using asegura que Dispose se ejecute al salir.',
                },
              ],
            },
            {
              title: 'Patrón de liberación completo',
              contentMarkdown: `## Dispose bien hecho

Una clase con recursos nativos suele implementar el patrón completo: un \`Dispose()\` público, un \`Dispose(bool)\` protegido y un finalizador opcional. También debe ser idempotente: llamar dos veces no debe fallar.

\`\`\`csharp
class Recurso : IDisposable
{
    private bool cerrado;

    public void Dispose()
    {
        Dispose(true);
        GC.SuppressFinalize(this);
    }

    protected virtual void Dispose(bool liberar)
    {
        if (cerrado) return;
        if (liberar)
        {
            Console.WriteLine("recursos liberados");
        }
        cerrado = true;
    }
}
\`\`\`

La bandera evita liberar dos veces. En la mayoría de apps basta con \`using\` y clases de la biblioteca; implementa el patrón completo solo si envuelves recursos nativos.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Por qué Dispose debe poder llamarse dos veces?',
                  options: ['Porque using lo llama siempre dos veces', 'Porque debe ser idempotente', 'Porque el GC lo exige', 'No debe poder'],
                  answerIndex: 1,
                  explanation: 'Un Dispose idempotente evita errores si se libera más de una vez.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la llamada que evita el finalizador: GC.___(this);',
                  answer: 'SuppressFinalize',
                  explanation: 'SuppressFinalize evita que el finalizador vuelva a liberar.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: recurso que se cierra',
            instructions: 'Crea una clase Recurso que implemente IDisposable: Usar escribe abierto y Dispose escribe cerrado. Usa using y llama a Usar.',
            starterCode: `using System;

class Recurso : IDisposable
{
    public void Usar()
    {
        Console.WriteLine("abierto");
    }

    public void Dispose()
    {
        // Escribe cerrado.
    }
}

class Program
{
    static void Main()
    {
        using (Recurso r = new Recurso())
        {
            r.Usar();
        }
    }
}`,
            solutionCode: `using System;

class Recurso : IDisposable
{
    public void Usar()
    {
        Console.WriteLine("abierto");
    }

    public void Dispose()
    {
        Console.WriteLine("cerrado");
    }
}

class Program
{
    static void Main()
    {
        using (Recurso r = new Recurso())
        {
            r.Usar();
        }
    }
}`,
            expectedOutput: 'abierto\ncerrado',
          },
        },
      ],
    },
    {
      key: 'cs-archivos',
      levels: [
        {
          key: 'cs-archivos-streams',
          lessons: [
            {
              title: 'Leer y escribir archivos',
              contentMarkdown: `## Datos que sobreviven al programa

\`File.ReadAllText\` y \`File.WriteAllText\` son la forma más rápida de trabajar con archivos pequeños. \`File.Exists\` comprueba si existe y \`Directory.CreateDirectory\` prepara carpetas.

\`\`\`csharp
using System.IO;

File.WriteAllText("puntos.txt", "120");
string contenido = File.ReadAllText("puntos.txt");
Console.WriteLine(contenido);

if (File.Exists("puntos.txt"))
{
    File.Delete("puntos.txt");
}
\`\`\`

Las rutas relativas se resuelven desde el directorio de trabajo del programa. En los laboratorios, ese directorio es temporal y se borra al terminar, así que puedes experimentar sin miedo.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método lee todo el texto de un archivo?',
                  options: ['File.Read', 'File.ReadAllText', 'File.Open', 'File.Load'],
                  answerIndex: 1,
                  explanation: 'ReadAllText devuelve el contenido completo como string.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la escritura de un archivo: File.___("dato.txt", "hola");',
                  answer: 'WriteAllText',
                  explanation: 'WriteAllText crea o reemplaza el archivo con el texto.',
                },
              ],
            },
            {
              title: 'Streams y lectura por líneas',
              contentMarkdown: `## Procesar sin cargar todo

Un **stream** procesa datos por partes. \`StreamReader\` lee línea a línea, ideal para archivos grandes o para procesar mientras llegan los datos.

\`\`\`csharp
using System.IO;

using (StreamWriter writer = new StreamWriter("equipo.txt"))
{
    writer.WriteLine("Nova");
    writer.WriteLine("Lumen");
}

using (StreamReader reader = new StreamReader("equipo.txt"))
{
    string linea;
    while ((linea = reader.ReadLine()) != null)
    {
        Console.WriteLine(linea);
    }
}
\`\`\`

El \`using\` cierra el stream y vuelca los datos al disco. Si olvidas cerrar un \`StreamWriter\`, parte de la información puede quedarse en el búfer.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué clase lee un archivo línea a línea?',
                  options: ['StreamWriter', 'StreamReader', 'FileInfo', 'Path'],
                  answerIndex: 1,
                  explanation: 'StreamReader.ReadLine devuelve una línea cada vez.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la lectura de una línea: string linea = reader.___();',
                  answer: 'ReadLine',
                  explanation: 'ReadLine lee hasta el salto de línea o devuelve null al final.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: archivo de héroe',
            instructions: 'Escribe el texto Nova en datos.txt, léelo y muestra el contenido.',
            starterCode: `using System;
using System.IO;

class Program
{
    static void Main()
    {
        // Escribe, lee y muestra datos.txt.
    }
}`,
            solutionCode: `using System;
using System.IO;

class Program
{
    static void Main()
    {
        File.WriteAllText("datos.txt", "Nova");
        Console.WriteLine(File.ReadAllText("datos.txt"));
    }
}`,
            expectedOutput: 'Nova',
          },
        },
        {
          key: 'cs-json',
          lessons: [
            {
              title: 'Objetos a JSON',
              contentMarkdown: `## Un formato para hablar con otros sistemas

JSON representa objetos con pares clave-valor. En .NET Framework puedes usar \`JavaScriptSerializer\` para convertir objetos a texto y reconstruirlos.

\`\`\`csharp
using System.Web.Script.Serialization;

class Heroe
{
    public string nombre { get; set; }
    public int nivel { get; set; }
}

JavaScriptSerializer json = new JavaScriptSerializer();
Heroe h = new Heroe { nombre = "Nova", nivel = 3 };
string texto = json.Serialize(h);
Console.WriteLine(texto);
\`\`\`

El resultado es texto plano que puedes guardar o enviar por red. Las claves suelen escribirse en minúscula o camelCase según el sistema que recibe los datos.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué representa JSON?',
                  options: ['Un lenguaje de programación', 'Un formato de texto para datos', 'Una base de datos', 'Un compilador'],
                  answerIndex: 1,
                  explanation: 'JSON es un formato de intercambio de datos legible por humanos y máquinas.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que convierte un objeto a JSON: json.___(h)',
                  answer: 'Serialize',
                  explanation: 'Serialize transforma el objeto en una cadena JSON.',
                },
              ],
            },
            {
              title: 'JSON a objetos',
              contentMarkdown: `## Reconstruir datos

\`Deserialize<T>\` convierte texto JSON en un objeto del tipo indicado. Si el JSON no coincide con las propiedades, los valores quedan por defecto o se produce un error.

\`\`\`csharp
using System.Web.Script.Serialization;

class Heroe
{
    public string nombre { get; set; }
    public int nivel { get; set; }
}

JavaScriptSerializer json = new JavaScriptSerializer();
Heroe h = json.Deserialize<Heroe>("{\\"nombre\\":\\"Nova\\",\\"nivel\\":3}");
Console.WriteLine(h.nombre + " " + h.nivel);
\`\`\`

Valida siempre los datos que vienen de fuera: un JSON puede estar incompleto o tener tipos distintos. En proyectos modernos se usa \`System.Text.Json\`, pero la idea de serializar y deserializar es la misma.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método convierte JSON en un objeto?',
                  options: ['Serialize', 'Deserialize', 'Parse', 'Read'],
                  answerIndex: 1,
                  explanation: 'Deserialize<T> reconstruye un objeto del tipo T.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena la deserialización de un héroe.',
                  pieces: [
                    'JavaScriptSerializer json = new JavaScriptSerializer();',
                    'Heroe h = json.Deserialize<Heroe>(texto);',
                    'Console.WriteLine(h.nombre);',
                  ],
                  explanation: 'Primero se crea el serializador, luego se deserializa y al final se usa.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: héroe en JSON',
            instructions: 'Serializa un objeto Heroe con nombre Nova y nivel 3 usando JavaScriptSerializer y muestra el JSON.',
            starterCode: `using System;
using System.Web.Script.Serialization;

class Heroe
{
    public string nombre { get; set; }
    public int nivel { get; set; }
}

class Program
{
    static void Main()
    {
        // Serializa el héroe.
    }
}`,
            solutionCode: `using System;
using System.Web.Script.Serialization;

class Heroe
{
    public string nombre { get; set; }
    public int nivel { get; set; }
}

class Program
{
    static void Main()
    {
        Heroe h = new Heroe();
        h.nombre = "Nova";
        h.nivel = 3;
        JavaScriptSerializer json = new JavaScriptSerializer();
        Console.WriteLine(json.Serialize(h));
    }
}`,
            expectedOutput: '{"nombre":"Nova","nivel":3}',
          },
        },
      ],
    },
    {
      key: 'cs-async',
      levels: [
        {
          key: 'cs-tasks',
          lessons: [
            {
              title: 'Task y async/await',
              contentMarkdown: `## Esperar sin bloquear

Una \`Task\` representa trabajo que ocurre en el futuro. \`async\` marca un método que puede esperar y \`await\` pausa sin congelar el hilo.

\`\`\`csharp
static async Task Descargar()
{
    Console.WriteLine("inicio");
    await Task.Delay(100);
    Console.WriteLine("fin");
}

static void Main()
{
    Descargar().Wait();
}
\`\`\`

En una app de consola usamos \`Wait()\` para esperar al final. En una interfaz gráfica o web, \`await\` devuelve el control al sistema mientras la operación termina. No uses \`.Result\` dentro de un método async: puede bloquear y causar interbloqueos.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace await?',
                  options: ['Bloquea el hilo principal', 'Espera sin bloquear el hilo', 'Cancela la tarea', 'Crea un hilo nuevo'],
                  answerIndex: 1,
                  explanation: 'await suspende el método y libera el hilo mientras espera.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el tipo de retorno de un método async sin valor: async ___ Descargar()',
                  answer: 'Task',
                  explanation: 'Task representa una operación asíncrona que no devuelve valor.',
                },
              ],
            },
            {
              title: 'Task.Run y excepciones',
              contentMarkdown: `## Trabajo en segundo plano

\`Task.Run\` mueve trabajo a un hilo del pool. Es útil para cálculos pesados, no para operaciones de red que ya son asíncronas. Las excepciones se guardan dentro de la tarea hasta que la esperas.

\`\`\`csharp
static async Task<int> Calcular()
{
    return await Task.Run(() =>
    {
        int total = 0;
        for (int i = 1; i <= 10; i++) total += i;
        return total;
    });
}

static void Main()
{
    Task<int> tarea = Calcular();
    tarea.Wait();
    Console.WriteLine(tarea.Result);
}
\`\`\`

Si una tarea falla, \`await\` vuelve a lanzar la excepción. Envolver la espera en try/catch te permite manejar el error con normalidad.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Para qué sirve Task.Run?',
                  options: ['Para mover trabajo a otro hilo', 'Para crear archivos', 'Para esperar sin async', 'Para cerrar la app'],
                  answerIndex: 0,
                  explanation: 'Task.Run ejecuta trabajo en un hilo del pool.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la espera de una tarea sin bloquear: ___ tarea;',
                  answer: 'await',
                  explanation: 'await espera el resultado de la tarea de forma asíncrona.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: tarea con espera',
            instructions: 'Crea un método async que escriba inicio, espere 50 ms con Task.Delay y escriba fin. Ejecútalo desde Main con .Wait().',
            starterCode: `using System;
using System.Threading.Tasks;

class Program
{
    static async Task Ejecutar()
    {
        // inicio, espera y fin.
    }

    static void Main()
    {
        Ejecutar().Wait();
    }
}`,
            solutionCode: `using System;
using System.Threading.Tasks;

class Program
{
    static async Task Ejecutar()
    {
        Console.WriteLine("inicio");
        await Task.Delay(50);
        Console.WriteLine("fin");
    }

    static void Main()
    {
        Ejecutar().Wait();
    }
}`,
            expectedOutput: 'inicio\nfin',
          },
        },
        {
          key: 'cs-paralelismo',
          lessons: [
            {
              title: 'CuandoAll y cancelación',
              contentMarkdown: `## Varias tareas a la vez

\`Task.WhenAll\` espera a que terminen varias tareas y devuelve sus resultados. \`CancellationTokenSource\` permite pedir que una operación se detenga de forma cooperativa.

\`\`\`csharp
using System.Threading;
using System.Threading.Tasks;

CancellationTokenSource cts = new CancellationTokenSource();
cts.CancelAfter(500);

Task t = Task.Run(() =>
{
    for (int i = 0; i < 100; i++)
    {
        cts.Token.ThrowIfCancellationRequested();
        Thread.Sleep(10);
    }
}, cts.Token);

try { t.Wait(); }
catch (AggregateException) { Console.WriteLine("cancelada"); }
\`\`\`

La cancelación no mata el hilo: la tarea debe revisar el token y decidir cuándo parar. Así puede cerrar archivos y liberar recursos antes de terminar.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace Task.WhenAll?',
                  options: ['Cancela todas las tareas', 'Espera a que todas terminen', 'Ejecuta solo la primera', 'Borra las tareas'],
                  answerIndex: 1,
                  explanation: 'WhenAll espera la finalización de todas las tareas indicadas.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la comprobación de cancelación: token.___();',
                  answer: 'ThrowIfCancellationRequested',
                  explanation: 'Ese método lanza si se pidió cancelar la operación.',
                },
              ],
            },
            {
              title: 'Estado compartido y lock',
              contentMarkdown: `## Cuidado con la carrera

Cuando dos hilos modifican la misma variable, el resultado puede ser impredecible. \`lock\` permite que solo un hilo entre a la vez en una sección crítica. \`Interlocked\` hace operaciones atómicas simples.

\`\`\`csharp
using System.Threading;
using System.Threading.Tasks;

int contador = 0;
object candado = new object();

Parallel.For(0, 1000, i =>
{
    lock (candado)
    {
        contador++;
    }
});

Console.WriteLine(contador);
\`\`\`

El objeto del \`lock\` debe ser privado y no debe ser \`this\` ni un tipo público. Para sumar o incrementar, \`Interlocked.Increment(ref contador)\` es más rápido y claro.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué problema evita lock?',
                  options: ['Condiciones de carrera', 'Errores de sintaxis', 'Falta de memoria', 'Bucles infinitos'],
                  answerIndex: 0,
                  explanation: 'lock serializa el acceso a una sección crítica entre hilos.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el incremento atómico: Interlocked.___(ref contador);',
                  answer: 'Increment',
                  explanation: 'Interlocked.Increment suma uno de forma atómica.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: dos tareas en paralelo',
            instructions: 'Ejecuta dos tareas que devuelvan 20 y 22 con Task.Run, espera a ambas y muestra la suma.',
            starterCode: `using System;
using System.Threading.Tasks;

class Program
{
    static void Main()
    {
        // Crea dos tareas, espera y suma.
    }
}`,
            solutionCode: `using System;
using System.Threading.Tasks;

class Program
{
    static void Main()
    {
        Task<int> a = Task.Run(() => 20);
        Task<int> b = Task.Run(() => 22);
        Task.WaitAll(a, b);
        Console.WriteLine(a.Result + b.Result);
    }
}`,
            expectedOutput: '42',
          },
        },
      ],
    },
    {
      key: 'cs-calidad',
      levels: [
        {
          key: 'cs-pruebas',
          lessons: [
            {
              title: 'Depurar y comprobar',
              contentMarkdown: `## Cómo saber que funciona

Depurar es formular hipótesis y comprobarlas. Un **assert** expresa una condición que debe cumplirse; si falla, el programa se detiene con información útil.

\`\`\`csharp
static void AssertEqual(int esperado, int real)
{
    if (esperado != real)
    {
        throw new Exception("Esperaba " + esperado + " pero fue " + real);
    }
}

int Sumar(int a, int b) { return a + b; }

AssertEqual(5, Sumar(2, 3));
Console.WriteLine("OK");
\`\`\`

Prueba primero un caso normal, luego los bordes (0, negativos, listas vacías) y por último los errores esperados. Un buen test falla por una razón clara.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué expresa un assert?',
                  options: ['Una condición que debe cumplirse', 'Una consulta a la base de datos', 'Un bucle', 'Una interfaz'],
                  answerIndex: 0,
                  explanation: 'Un assert verifica una condición y falla si no se cumple.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el patrón de tres pasos: Arrange, Act, ___',
                  answer: 'Assert',
                  explanation: 'El patrón AAA termina comprobando el resultado con Assert.',
                },
              ],
            },
            {
              title: 'Pruebas unitarias y refactor',
              contentMarkdown: `## Cambiar sin romper

Una **prueba unitaria** aísla una unidad de código y comprueba su comportamiento. Si tienes una red de pruebas, puedes refactorizar con confianza: si algo se rompe, lo sabrás de inmediato.

\`\`\`csharp
static int Descuento(int precio, int porcentaje)
{
    if (porcentaje < 0 || porcentaje > 100)
        throw new ArgumentOutOfRangeException("porcentaje");
    return precio - (precio * porcentaje / 100);
}

// Pruebas mentales:
// Descuento(100, 10) == 90
// Descuento(50, 0) == 50
// Descuento(10, 101) lanza excepción
\`\`\`

Refactorizar es cambiar la estructura sin cambiar el comportamiento. Nombres claros, métodos pequeños y pruebas que cubran los bordes hacen que el cambio sea seguro.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué es refactorizar?',
                  options: ['Añadir funciones', 'Mejorar la estructura sin cambiar el comportamiento', 'Reescribir desde cero', 'Eliminar pruebas'],
                  answerIndex: 1,
                  explanation: 'El refactor preserva el comportamiento observable.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el patrón: Arrange, ___, Assert',
                  answer: 'Act',
                  explanation: 'Act ejecuta la acción que se va a comprobar.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: primera prueba',
            instructions: 'Crea AssertEqual y Sumar. Comprueba que Sumar(2,3) es 5 y muestra OK si pasa.',
            starterCode: `using System;

class Program
{
    static int Sumar(int a, int b)
    {
        return a + b;
    }

    static void AssertEqual(int esperado, int real)
    {
        // Lanza excepción si no coinciden.
    }

    static void Main()
    {
        AssertEqual(5, Sumar(2, 3));
        Console.WriteLine("OK");
    }
}`,
            solutionCode: `using System;

class Program
{
    static int Sumar(int a, int b)
    {
        return a + b;
    }

    static void AssertEqual(int esperado, int real)
    {
        if (esperado != real)
        {
            throw new Exception("Esperaba " + esperado + " pero fue " + real);
        }
    }

    static void Main()
    {
        AssertEqual(5, Sumar(2, 3));
        Console.WriteLine("OK");
    }
}`,
            expectedOutput: 'OK',
          },
        },
        {
          key: 'cs-solid',
          lessons: [
            {
              title: 'Los principios SOLID',
              contentMarkdown: `## Diseño que aguanta cambios

**S** responsabilidad única, **O** abierto/cerrado, **L** sustitución de Liskov, **I** segregación de interfaces y **D** inversión de dependencias. Cada principio reduce una forma de acoplamiento.

\`\`\`csharp
interface IDescuento
{
    int Aplicar(int precio);
}

class SinDescuento : IDescuento
{
    public int Aplicar(int precio) { return precio; }
}

class DescuentoFijo : IDescuento
{
    private readonly int cantidad;
    public DescuentoFijo(int cantidad) { this.cantidad = cantidad; }
    public int Aplicar(int precio) { return precio - cantidad; }
}
\`\`\`

Una clase debe tener una razón para cambiar. Si añadir una regla de descuento obliga a modificar una clase gigante, probablemente falte una abstracción.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué principio pide depender de abstracciones?',
                  options: ['Responsabilidad única', 'Abierto/cerrado', 'Inversión de dependencias', 'Liskov'],
                  answerIndex: 2,
                  explanation: 'La D de SOLID invierte dependencias hacia interfaces.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la S de SOLID: ___ única',
                  answer: 'responsabilidad',
                  explanation: 'Cada clase debe tener una sola razón para cambiar.',
                },
              ],
            },
            {
              title: 'Patrones: estrategia y fábrica',
              contentMarkdown: `## Soluciones con nombre

Un **patrón** es una solución probada para un problema recurrente. **Estrategia** encapsula algoritmos intercambiables; **fábrica** centraliza la creación de objetos.

\`\`\`csharp
class Tienda
{
    private readonly IDescuento descuento;

    public Tienda(IDescuento descuento)
    {
        this.descuento = descuento;
    }

    public int Cobrar(int precio)
    {
        return descuento.Aplicar(precio);
    }
}

Tienda tienda = new Tienda(new DescuentoFijo(10));
Console.WriteLine(tienda.Cobrar(100)); // 90
\`\`\`

La tienda no sabe qué descuento usa: solo conoce el contrato. Cambiar el comportamiento es pasar otra estrategia. Los patrones son vocabulario, no recetas obligatorias.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué patrón encapsula algoritmos intercambiables?',
                  options: ['Singleton', 'Estrategia', 'Observer', 'Factory'],
                  answerIndex: 1,
                  explanation: 'Strategy permite cambiar el algoritmo sin cambiar el cliente.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la inyección de la estrategia: new Tienda(___ DescuentoFijo(10))',
                  answer: 'new',
                  explanation: 'La tienda recibe una instancia concreta de la estrategia.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: estrategia de descuento',
            instructions: 'Crea IDescuento con Aplicar, una estrategia DescuentoFijo y una Tienda que la reciba. Muestra el precio de 100 con descuento de 10.',
            starterCode: `using System;

interface IDescuento
{
    int Aplicar(int precio);
}

class DescuentoFijo : IDescuento
{
    private readonly int cantidad;

    public DescuentoFijo(int cantidad)
    {
        this.cantidad = cantidad;
    }

    public int Aplicar(int precio)
    {
        // Aplica el descuento.
        return precio;
    }
}

class Tienda
{
    private readonly IDescuento descuento;

    public Tienda(IDescuento descuento)
    {
        this.descuento = descuento;
    }

    public int Cobrar(int precio)
    {
        return descuento.Aplicar(precio);
    }
}

class Program
{
    static void Main()
    {
        Tienda tienda = new Tienda(new DescuentoFijo(10));
        Console.WriteLine(tienda.Cobrar(100));
    }
}`,
            solutionCode: `using System;

interface IDescuento
{
    int Aplicar(int precio);
}

class DescuentoFijo : IDescuento
{
    private readonly int cantidad;

    public DescuentoFijo(int cantidad)
    {
        this.cantidad = cantidad;
    }

    public int Aplicar(int precio)
    {
        return precio - cantidad;
    }
}

class Tienda
{
    private readonly IDescuento descuento;

    public Tienda(IDescuento descuento)
    {
        this.descuento = descuento;
    }

    public int Cobrar(int precio)
    {
        return descuento.Aplicar(precio);
    }
}

class Program
{
    static void Main()
    {
        Tienda tienda = new Tienda(new DescuentoFijo(10));
        Console.WriteLine(tienda.Cobrar(100));
    }
}`,
            expectedOutput: '90',
          },
        },
      ],
    },
    {
      key: 'cs-hexagonal',
      levels: [
        {
          key: 'cs-hex-puertos',
          lessons: [
            {
              title: 'El dominio y sus puertos',
              contentMarkdown: `## El centro no conoce los detalles

En **arquitectura hexagonal**, el dominio contiene las reglas del negocio y no depende de la base de datos ni de HTTP. Los **puertos** son interfaces que declaran lo que el dominio necesita; los **adaptadores** lo implementan.

\`\`\`csharp
public interface IRepositorioHeroes
{
    Heroe Buscar(int id);
}

public class RepositorioMemoria : IRepositorioHeroes
{
    private readonly Dictionary<int, Heroe> datos = new Dictionary<int, Heroe>();

    public Heroe Buscar(int id)
    {
        Heroe h;
        datos.TryGetValue(id, out h);
        return h;
    }
}
\`\`\`

El dominio define la interfaz; la infraestructura la implementa. Así puedes probar las reglas con un repositorio en memoria sin levantar MySQL.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué es un puerto en arquitectura hexagonal?',
                  options: ['Una tabla de MySQL', 'Una interfaz del dominio', 'Un controlador HTTP', 'Un archivo de configuración'],
                  answerIndex: 1,
                  explanation: 'El puerto es una interfaz que expresa una necesidad del dominio.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la interfaz que declara la búsqueda: ___ IRepositorioHeroes { Heroe Buscar(int id); }',
                  answer: 'interface',
                  explanation: 'El puerto se declara como una interfaz.',
                },
              ],
            },
            {
              title: 'Adaptadores que conectan',
              contentMarkdown: `## Cambiar la infraestructura sin tocar el dominio

Un adaptador traduce entre el mundo exterior y el puerto. Puede ser un repositorio MySQL, una API, una cola o un repositorio en memoria para pruebas.

\`\`\`csharp
public class RepositorioHeroesSql : IRepositorioHeroes
{
    public Heroe Buscar(int id)
    {
        // Aquí iría la consulta real.
        return new Heroe { Id = id, Nombre = "Nova" };
    }
}
\`\`\`

El caso de uso recibe el puerto, no la implementación. Cambiar de MySQL a memoria es cambiar la pieza que se inyecta en el arranque, sin reescribir las reglas.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Quién implementa un puerto?',
                  options: ['El dominio', 'Un adaptador', 'El usuario', 'La base de datos'],
                  answerIndex: 1,
                  explanation: 'Los adaptadores implementan las interfaces definidas por el dominio.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la clase que implementa el puerto: class RepositorioSql : ___',
                  answer: 'IRepositorioHeroes',
                  explanation: 'La clase declara que implementa la interfaz del puerto.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: puerto y adaptador',
            instructions: 'Define IRepositorio con Buscar(int) y un adaptador en memoria que devuelva "Nova". Muestra el nombre.',
            starterCode: `using System;
using System.Collections.Generic;

interface IRepositorio
{
    string Buscar(int id);
}

class RepositorioMemoria : IRepositorio
{
    public string Buscar(int id)
    {
        // Devuelve Nova.
        return "";
    }
}

class Program
{
    static void Main()
    {
        IRepositorio repo = new RepositorioMemoria();
        Console.WriteLine(repo.Buscar(1));
    }
}`,
            solutionCode: `using System;
using System.Collections.Generic;

interface IRepositorio
{
    string Buscar(int id);
}

class RepositorioMemoria : IRepositorio
{
    private readonly Dictionary<int, string> datos = new Dictionary<int, string>();

    public RepositorioMemoria()
    {
        datos[1] = "Nova";
    }

    public string Buscar(int id)
    {
        string valor;
        datos.TryGetValue(id, out valor);
        return valor;
    }
}

class Program
{
    static void Main()
    {
        IRepositorio repo = new RepositorioMemoria();
        Console.WriteLine(repo.Buscar(1));
    }
}`,
            expectedOutput: 'Nova',
          },
        },
        {
          key: 'cs-hex-casos',
          lessons: [
            {
              title: 'Casos de uso que orquestan',
              contentMarkdown: `## La aplicación coordina, el dominio decide

Un **caso de uso** representa una acción del sistema: registrar un héroe, completar un nivel, comprar una pieza. Recibe puertos por constructor y coordina el dominio.

\`\`\`csharp
public class CompletarNivel
{
    private readonly IRepositorioHeroes repositorio;

    public CompletarNivel(IRepositorioHeroes repositorio)
    {
        this.repositorio = repositorio;
    }

    public void Ejecutar(int heroeId, int xp)
    {
        Heroe heroe = repositorio.Buscar(heroeId);
        heroe.GanarXp(xp);
        repositorio.Guardar(heroe);
    }
}
\`\`\`

El caso de uso no sabe si el repositorio es SQL o memoria. Su prueba consiste en pasar un doble y comprobar que el héroe terminó con más XP.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué recibe un caso de uso para acceder a datos?',
                  options: ['Una conexión MySQL', 'Un puerto o interfaz', 'Un archivo JSON', 'Un controlador'],
                  answerIndex: 1,
                  explanation: 'El caso de uso depende de una abstracción, no de la infraestructura.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que ejecuta la acción: public void ___ (int id, int xp)',
                  answer: 'Ejecutar',
                  explanation: 'Ejecutar es un nombre habitual para el método principal de un caso de uso.',
                },
              ],
            },
            {
              title: 'Probar sin base de datos',
              contentMarkdown: `## Adaptadores falsos

Un **doble de prueba** implementa el mismo puerto que el adaptador real, pero guarda datos en memoria o registra llamadas. Así pruebas el caso de uso rápido y sin efectos externos.

\`\`\`csharp
class RepositorioFalso : IRepositorioHeroes
{
    public Heroe Guardado;

    public Heroe Buscar(int id)
    {
        return new Heroe { Id = id, Nombre = "Test", Xp = 0 };
    }

    public void Guardar(Heroe heroe)
    {
        Guardado = heroe;
    }
}
\`\`\`

La prueba crea el falso, ejecuta el caso de uso y comprueba el estado. No necesita MySQL, red ni esperas. Esa velocidad permite ejecutar cientos de pruebas en segundos.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué es un doble de prueba?',
                  options: ['Una copia de la base de datos', 'Una implementación falsa de un puerto', 'Un segundo servidor', 'Un tipo de excepción'],
                  answerIndex: 1,
                  explanation: 'El doble implementa el contrato para aislar la prueba.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la clase de prueba que implementa el puerto: class RepositorioFalso : ___',
                  answer: 'IRepositorioHeroes',
                  explanation: 'El doble debe cumplir el mismo contrato que el adaptador real.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: caso de uso con doble',
            instructions: 'Crea un caso de uso Saludar que reciba un saludo por constructor y lo use para mostrar "Hola Nova". Usa un doble que devuelva Nova.',
            starterCode: `using System;

interface ISaludo
{
    string Nombre();
}

class SaludoFalso : ISaludo
{
    public string Nombre()
    {
        return "Nova";
    }
}

class CasoSaludar
{
    private readonly ISaludo saludo;

    public CasoSaludar(ISaludo saludo)
    {
        this.saludo = saludo;
    }

    public void Ejecutar()
    {
        // Muestra Hola + nombre.
    }
}

class Program
{
    static void Main()
    {
        new CasoSaludar(new SaludoFalso()).Ejecutar();
    }
}`,
            solutionCode: `using System;

interface ISaludo
{
    string Nombre();
}

class SaludoFalso : ISaludo
{
    public string Nombre()
    {
        return "Nova";
    }
}

class CasoSaludar
{
    private readonly ISaludo saludo;

    public CasoSaludar(ISaludo saludo)
    {
        this.saludo = saludo;
    }

    public void Ejecutar()
    {
        Console.WriteLine("Hola " + saludo.Nombre());
    }
}

class Program
{
    static void Main()
    {
        new CasoSaludar(new SaludoFalso()).Ejecutar();
    }
}`,
            expectedOutput: 'Hola Nova',
          },
        },
      ],
    },
    {
      key: 'cs-clean',
      levels: [
        {
          key: 'cs-clean-dependencias',
          lessons: [
            {
              title: 'La regla de dependencia',
              contentMarkdown: `## Las flechas apuntan hacia dentro

En **Clean Architecture**, las capas externas conocen a las internas, pero las internas no conocen a las externas. Entidades y casos de uso están en el centro; controladores, repositorios y frameworks en la periferia.

\`\`\`csharp
// Centro: no conoce nada externo.
public class Heroe
{
    public int Xp { get; private set; }
    public void Ganar(int cantidad) { Xp += cantidad; }
}

// Puerto definido por el centro.
public interface IHeroeRepository
{
    void Guardar(Heroe heroe);
}
\`\`\`

Si el dominio importa \`MySqlConnection\`, la regla se rompe. La inversión de dependencias permite que el centro defina la interfaz y la infraestructura la implemente.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Hacia dónde apuntan las dependencias en Clean Architecture?',
                  options: ['Hacia fuera', 'Hacia el dominio', 'Hacia la base de datos', 'Hacia el controlador'],
                  answerIndex: 1,
                  explanation: 'Las capas externas dependen de las internas, nunca al revés.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la interfaz que el centro define para persistencia: ___ IHeroeRepository',
                  answer: 'interface',
                  explanation: 'El centro declara el puerto como interfaz.',
                },
              ],
            },
            {
              title: 'Entidades con reglas',
              contentMarkdown: `## Datos que se protegen solos

Una **entidad** no es solo un contenedor de datos: encapsula invariantes. Si el nivel no puede bajar de 1 ni pasar de 99, la entidad lo impide aunque el controlador se equivoque.

\`\`\`csharp
public class Nivel
{
    public int Valor { get; private set; }

    public Nivel(int valor)
    {
        Valor = valor < 1 ? 1 : valor > 99 ? 99 : valor;
    }

    public void Subir()
    {
        if (Valor < 99) Valor++;
    }
}
\`\`\`

Las reglas viven cerca de los datos que protegen. Los casos de uso coordinan; los controladores traducen HTTP. Cada capa tiene una responsabilidad clara.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Dónde deben vivir las reglas invariantes?',
                  options: ['En el controlador', 'En la entidad', 'En el HTML', 'En la base de datos'],
                  answerIndex: 1,
                  explanation: 'La entidad protege su propio estado y sus reglas.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el modificador que impide cambiar el valor desde fuera: public int Valor { get; ___ set; }',
                  answer: 'private',
                  explanation: 'private set obliga a pasar por los métodos de la entidad.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: entidad protegida',
            instructions: 'Crea una entidad Nivel que limite su valor entre 1 y 99 en el constructor. Crea Nivel(150) y muestra el valor.',
            starterCode: `using System;

class Nivel
{
    public int Valor { get; private set; }

    public Nivel(int valor)
    {
        // Limita entre 1 y 99.
    }
}

class Program
{
    static void Main()
    {
        Console.WriteLine(new Nivel(150).Valor);
    }
}`,
            solutionCode: `using System;

class Nivel
{
    public int Valor { get; private set; }

    public Nivel(int valor)
    {
        if (valor < 1) Valor = 1;
        else if (valor > 99) Valor = 99;
        else Valor = valor;
    }
}

class Program
{
    static void Main()
    {
        Console.WriteLine(new Nivel(150).Valor);
    }
}`,
            expectedOutput: '99',
          },
        },
        {
          key: 'cs-clean-composicion',
          lessons: [
            {
              title: 'Adaptadores y controladores',
              contentMarkdown: `## Traducir el mundo exterior

Un controlador recibe una petición, valida el formato y llama a un caso de uso. No contiene reglas de negocio. Un repositorio traduce entre objetos y filas de la base de datos.

\`\`\`csharp
public class HeroeController
{
    private readonly CompletarNivel caso;

    public HeroeController(CompletarNivel caso)
    {
        this.caso = caso;
    }

    public void Completar(int id)
    {
        caso.Ejecutar(id, 20);
    }
}
\`\`\`

El controlador es un adaptador de entrada; el repositorio es un adaptador de salida. Ambos son reemplazables y se prueban por separado.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué contiene un controlador en Clean Architecture?',
                  options: ['Reglas de negocio', 'Traducción de entrada y llamada al caso de uso', 'Consultas SQL', 'La configuración de MySQL'],
                  answerIndex: 1,
                  explanation: 'El controlador adapta la entrada y delega en el caso de uso.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el adaptador de salida que guarda héroes: class HeroeRepository : ___',
                  answer: 'IHeroeRepository',
                  explanation: 'El repositorio concreto implementa el puerto del centro.',
                },
              ],
            },
            {
              title: 'Raíz de composición',
              contentMarkdown: `## Unir las piezas al arrancar

La **raíz de composición** es el lugar donde se crean las implementaciones y se inyectan. Suele estar en el arranque de la aplicación, no en el dominio.

\`\`\`csharp
class Program
{
    static void Main()
    {
        IHeroeRepository repo = new HeroeRepositorySql();
        CompletarNivel caso = new CompletarNivel(repo);
        HeroeController controller = new HeroeController(caso);

        controller.Completar(1);
    }
}
\`\`\`

Solo aquí se conocen las clases concretas. El resto del sistema trabaja con interfaces. Cambiar MySQL por memoria es cambiar una línea en la raíz.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Dónde se conectan las implementaciones concretas?',
                  options: ['En el dominio', 'En la raíz de composición', 'En cada entidad', 'En el HTML'],
                  answerIndex: 1,
                  explanation: 'La raíz de composición arma el grafo de dependencias.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena el arranque de las piezas.',
                  pieces: [
                    'IHeroeRepository repo = new HeroeRepositorySql();',
                    'CompletarNivel caso = new CompletarNivel(repo);',
                    'HeroeController controller = new HeroeController(caso);',
                  ],
                  explanation: 'Primero el adaptador, luego el caso de uso y al final el controlador.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: composición final',
            instructions: 'Crea una interfaz ISaludo, un adaptador que devuelva Nova y un caso de uso que lo reciba. En Main arma las piezas y muestra "Hola Nova".',
            starterCode: `using System;

interface ISaludo
{
    string Nombre();
}

class SaludoReal : ISaludo
{
    public string Nombre()
    {
        return "Nova";
    }
}

class CasoSaludar
{
    private readonly ISaludo saludo;

    public CasoSaludar(ISaludo saludo)
    {
        this.saludo = saludo;
    }

    public void Ejecutar()
    {
        Console.WriteLine("Hola " + saludo.Nombre());
    }
}

class Program
{
    static void Main()
    {
        // Compón las piezas y ejecuta.
    }
}`,
            solutionCode: `using System;

interface ISaludo
{
    string Nombre();
}

class SaludoReal : ISaludo
{
    public string Nombre()
    {
        return "Nova";
    }
}

class CasoSaludar
{
    private readonly ISaludo saludo;

    public CasoSaludar(ISaludo saludo)
    {
        this.saludo = saludo;
    }

    public void Ejecutar()
    {
        Console.WriteLine("Hola " + saludo.Nombre());
    }
}

class Program
{
    static void Main()
    {
        ISaludo saludo = new SaludoReal();
        CasoSaludar caso = new CasoSaludar(saludo);
        caso.Ejecutar();
    }
}`,
            expectedOutput: 'Hola Nova',
          },
        },
      ],
    },
  ],
};
