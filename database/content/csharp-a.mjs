export default {
  modules: [
    {
      key: 'cs-fundamentos',
      levels: [
        {
          key: 'cs-variables',
          lessons: [
            {
              title: 'Una caja con tipo',
              contentMarkdown: `## Variables: cajas con etiqueta

Una variable es un nombre que apunta a un valor guardado en memoria. En C# cada caja tiene un **tipo**: no puedes guardar texto donde va un número. Eso evita errores antes de ejecutar el programa.

\`\`\`csharp
int vida = 100;
double precio = 19.99;
bool activo = true;
string nombre = "Nova";
char inicial = 'N';
\`\`\`

**int** guarda enteros, **double** decimales, **bool** verdadero/falso, **string** texto y **char** un solo carácter. El compilador revisa que los tipos encajen; si mezclas tipos incompatibles, el programa no compila.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué tipo usarías para guardar la cantidad de monedas de un héroe?',
                  options: ['string', 'int', 'bool', 'char'],
                  answerIndex: 1,
                  explanation: 'Las monedas son una cantidad entera, por eso usamos int.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el tipo que falta: ___ edad = 12;',
                  answer: 'int',
                  explanation: 'La edad es un número entero, así que el tipo es int.',
                },
              ],
            },
            {
              title: 'Constantes, var y conversión',
              contentMarkdown: `## Cuando el valor no cambia

\`const\` crea una constante: su valor se fija al compilar y no puede cambiar. \`var\` deja que el compilador deduzca el tipo a partir del valor inicial; no es un tipo dinámico, el tipo queda fijo.

\`\`\`csharp
const double IVA = 0.19;
var puntos = 50;          // int
var mensaje = "¡Hola!";   // string

int numero = int.Parse("42");
string texto = numero.ToString();
\`\`\`

Para convertir texto a número usamos **Parse** o **TryParse**. \`TryParse\` es más seguro porque devuelve un booleano en vez de lanzar una excepción si el texto no es un número.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué ocurre si intentas cambiar el valor de una constante?',
                  options: ['Se cambia sin problema', 'El programa lo ignora', 'El compilador da error', 'Se vuelve null'],
                  answerIndex: 2,
                  explanation: 'Una constante no puede reasignarse: el compilador lo impide.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la conversión segura de texto a número: int.___("7", out numero)',
                  answer: 'TryParse',
                  explanation: 'TryParse intenta convertir y devuelve true o false sin lanzar excepción.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: ficha del héroe',
            instructions: 'Crea variables para el nombre, la edad y la energía de un héroe. Muestra una línea con el formato exacto: Nova tiene 12 años y 80 de energía',
            starterCode: `using System;

class Program
{
    static void Main()
    {
        // Declara nombre, edad y energia y muestra la ficha.
    }
}`,
            solutionCode: `using System;

class Program
{
    static void Main()
    {
        string nombre = "Nova";
        int edad = 12;
        int energia = 80;
        Console.WriteLine(nombre + " tiene " + edad + " años y " + energia + " de energía");
    }
}`,
            expectedOutput: 'Nova tiene 12 años y 80 de energía',
          },
        },
        {
          key: 'cs-numeros-texto',
          lessons: [
            {
              title: 'Aritmética y precedencia',
              contentMarkdown: `## Números que calculan

C# usa \`+\`, \`-\`, \`*\`, \`/\` y \`%\`. La división entre enteros descarta los decimales: \`7 / 2\` da **3**, no 3.5. El operador \`%\` devuelve el resto y sirve para saber si un número es par.

\`\`\`csharp
int a = 7;
int b = 2;
Console.WriteLine(a / b);      // 3
Console.WriteLine(a % b);      // 1
Console.WriteLine(7.0 / 2);    // 3.5
\`\`\`

Los paréntesis mandan: \`(2 + 3) * 4\` es 20, mientras que \`2 + 3 * 4\` es 14. Cuando necesites decimales, al menos uno de los operandos debe ser \`double\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Cuánto vale 9 / 4 en C# si ambos son int?',
                  options: ['2.25', '2', '3', '1'],
                  answerIndex: 1,
                  explanation: 'La división entera descarta la parte decimal, así que queda 2.',
                },
                {
                  type: 'code_fill',
                  question: '¿Qué operador devuelve el resto de una división?',
                  answer: '%',
                  explanation: 'El operador % calcula el resto, por ejemplo 9 % 4 es 1.',
                },
              ],
            },
            {
              title: 'Texto, concatenación y consola',
              contentMarkdown: `## Hablar con el jugador

\`Console.WriteLine\` escribe una línea y \`Console.ReadLine\` lee lo que escribe el usuario. Puedes unir texto con \`+\` o usar marcadores de posición con \`{0}\`, \`{1}\`.

\`\`\`csharp
string nombre = "Nova";
int nivel = 3;
Console.WriteLine("Héroe: " + nombre);
Console.WriteLine("{0} está en el nivel {1}", nombre, nivel);
\`\`\`

La consola es tu primera interfaz: sirve para depurar, probar ideas y mostrar resultados. Recuerda que \`ReadLine\` devuelve **string**; si necesitas un número, conviértelo después.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método escribe una línea en la consola?',
                  options: ['Console.Read', 'Console.ReadLine', 'Console.WriteLine', 'Console.Clear'],
                  answerIndex: 2,
                  explanation: 'WriteLine escribe el texto y añade un salto de línea.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el marcador para el segundo valor: "{0} y {1}", a, b → "{0} y {___}", a, b',
                  answer: '1',
                  explanation: 'Los marcadores empiezan en 0, así que el segundo es {1}.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: área del castillo',
            instructions: 'Objetivo: usar variables y operaciones para calcular dos datos. Ya tienes ancho = 8 y alto = 5. Paso 1: calcula el área con ancho * alto y guárdala en una variable. Paso 2: calcula el perímetro con 2 * (ancho + alto) y guárdala en otra variable. Paso 3: usa Console.WriteLine() para mostrar Área y Perímetro en líneas diferentes. Resultado con acentos de ejemplo: Area: 40 / Perimetro: 26.',
            starterCode: `using System;

class Program
{
    static void Main()
    {
        int ancho = 8;
        int alto = 5;

        // 1. Crea una variable para el área.
        // 2. Crea una variable para el perímetro.
        // 3. Imprime ambas variables con Console.WriteLine().
    }
}`,
            solutionCode: `using System;

class Program
{
    static void Main()
    {
        int ancho = 8;
        int alto = 5;
        int area = ancho * alto;
        int perimetro = 2 * (ancho + alto);

        Console.WriteLine("Area: " + area);
        Console.WriteLine("Perimetro: " + perimetro);
    }
}`,
            expectedOutput: 'Area: 40\nPerimetro: 26',
          },
        },
      ],
    },
    {
      key: 'cs-control',
      levels: [
        {
          key: 'cs-decisiones',
          lessons: [
            {
              title: 'if, else if y else',
              contentMarkdown: `## Elegir un camino

\`if\` ejecuta un bloque solo si una condición es verdadera. \`else if\` prueba otra condición y \`else\` cubre el resto. Las condiciones se combinan con \`&&\` (y), \`||\` (o) y \`!\` (no).

\`\`\`csharp
int energia = 35;
if (energia >= 80)
{
    Console.WriteLine("Listo para la batalla");
}
else if (energia >= 30)
{
    Console.WriteLine("Puedo continuar");
}
else
{
    Console.WriteLine("Necesito descansar");
}
\`\`\`

El orden importa: se ejecuta la primera rama verdadera y las demás se saltan. Usa llaves incluso con una sola línea para evitar errores al crecer el bloque.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué rama se ejecuta si energia vale 50?',
                  options: ['La primera', 'La segunda', 'La tercera', 'Ninguna'],
                  answerIndex: 1,
                  explanation: '50 no llega a 80 pero sí a 30, así que entra en el else if.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena el bloque para mostrar "Mayor" cuando edad supera 17.',
                  pieces: [
                    'if (edad > 17)',
                    '{',
                    '    Console.WriteLine("Mayor");',
                    '}',
                  ],
                  explanation: 'Primero la condición, luego la llave de apertura, el cuerpo y la llave de cierre.',
                },
              ],
            },
            {
              title: 'switch y el operador ternario',
              contentMarkdown: `## Muchas opciones sin cadenas de if

\`switch\` compara un valor contra varios casos. Cada \`case\` termina con \`break\` para no seguir al siguiente; \`default\` atiende lo que no coincide.

\`\`\`csharp
int dia = 3;
switch (dia)
{
    case 1:
        Console.WriteLine("Lunes");
        break;
    case 3:
        Console.WriteLine("Miércoles");
        break;
    default:
        Console.WriteLine("Otro día");
        break;
}

string estado = dia == 3 ? "mitad" : "otro";
\`\`\`

El operador ternario \`condición ? valorSiTrue : valorSiFalse\` es útil para decisiones simples. Para muchas opciones relacionadas, \`switch\` suele leerse mejor.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué palabra evita que un case continúe al siguiente?',
                  options: ['continue', 'break', 'stop', 'return'],
                  answerIndex: 1,
                  explanation: 'break sale del switch; sin él, el flujo cae al siguiente case.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el caso por defecto: ___ : Console.WriteLine("Otro"); break;',
                  answer: 'default',
                  explanation: 'default se ejecuta cuando ningún case coincide.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: clasifica la edad',
            instructions: 'Lee una edad fija de 15 y muestra Niño si es menor de 13, Adolescente si es menor de 18, o Adulto en otro caso.',
            starterCode: `using System;

class Program
{
    static void Main()
    {
        int edad = 15;
        // Clasifica la edad.
    }
}`,
            solutionCode: `using System;

class Program
{
    static void Main()
    {
        int edad = 15;
        if (edad < 13)
        {
            Console.WriteLine("Niño");
        }
        else if (edad < 18)
        {
            Console.WriteLine("Adolescente");
        }
        else
        {
            Console.WriteLine("Adulto");
        }
    }
}`,
            expectedOutput: 'Adolescente',
          },
        },
        {
          key: 'cs-bucles',
          lessons: [
            {
              title: 'for y while',
              contentMarkdown: `## Repetir sin copiar y pegar

\`for\` es ideal cuando sabes cuántas veces repetir: inicialización, condición y avance en una sola línea. \`while\` repite mientras una condición siga siendo verdadera.

\`\`\`csharp
for (int i = 0; i < 3; i++)
{
    Console.WriteLine(i);
}

int vidas = 3;
while (vidas > 0)
{
    Console.WriteLine("Vida " + vidas);
    vidas--;
}
\`\`\`

Si olvidas avanzar la variable del \`while\`, el bucle nunca termina. Antes de escribir un bucle, pregúntate: ¿qué cambia en cada vuelta y cuándo debe parar?`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Cuántas veces se ejecuta for (int i = 0; i < 4; i++)?',
                  options: ['3', '4', '5', 'Infinitas'],
                  answerIndex: 1,
                  explanation: 'i toma 0, 1, 2 y 3: son 4 vueltas.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el bucle que repite mientras haya vidas: ___ (vidas > 0) { ... }',
                  answer: 'while',
                  explanation: 'while repite mientras la condición sea verdadera.',
                },
              ],
            },
            {
              title: 'do-while, break y continue',
              contentMarkdown: `## Control fino de las vueltas

\`do-while\` ejecuta el cuerpo al menos una vez y luego comprueba la condición. \`break\` sale del bucle y \`continue\` salta a la siguiente vuelta.

\`\`\`csharp
int n = 0;
do
{
    n++;
    if (n == 2) continue;
    if (n == 4) break;
    Console.WriteLine(n);
} while (n < 10);
\`\`\`

Este ejemplo imprime 1 y 3: en 2 salta con \`continue\` y en 4 corta con \`break\`. Úsalos con moderación; si un bucle necesita muchos saltos, quizá se pueda dividir en métodos más claros.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué bucle garantiza al menos una ejecución?',
                  options: ['for', 'while', 'do-while', 'foreach'],
                  answerIndex: 2,
                  explanation: 'do-while ejecuta el cuerpo antes de evaluar la condición.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena el bucle que imprime del 1 al 3.',
                  pieces: [
                    'for (int i = 1; i <= 3; i++)',
                    '{',
                    '    Console.WriteLine(i);',
                    '}',
                  ],
                  explanation: 'La cabecera del for va antes del bloque y las llaves encierran el cuerpo.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: suma del 1 al 10',
            instructions: 'Usa un bucle for para sumar los números del 1 al 10 y muestra el resultado.',
            starterCode: `using System;

class Program
{
    static void Main()
    {
        int suma = 0;
        // Suma del 1 al 10.
    }
}`,
            solutionCode: `using System;

class Program
{
    static void Main()
    {
        int suma = 0;
        for (int i = 1; i <= 10; i++)
        {
            suma += i;
        }
        Console.WriteLine(suma);
    }
}`,
            expectedOutput: '55',
          },
        },
      ],
    },
    {
      key: 'cs-metodos',
      levels: [
        {
          key: 'cs-metodos-parametros',
          lessons: [
            {
              title: 'Métodos que devuelven',
              contentMarkdown: `## Acciones reutilizables

Un método agrupa instrucciones bajo un nombre. Puede recibir **parámetros** y devolver un valor con \`return\`. Si no devuelve nada, su tipo es \`void\`.

\`\`\`csharp
static int Doble(int numero)
{
    return numero * 2;
}

static void Saludar(string nombre)
{
    Console.WriteLine("Hola " + nombre);
}
\`\`\`

Cada método debe hacer una cosa y tener un nombre que explique qué hace. Las variables declaradas dentro solo existen allí: eso se llama **ámbito** o scope.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué tipo de retorno tiene un método que no devuelve nada?',
                  options: ['null', 'int', 'void', 'empty'],
                  answerIndex: 2,
                  explanation: 'void indica que el método no devuelve un valor.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la palabra que devuelve el resultado: ___ numero * 2;',
                  answer: 'return',
                  explanation: 'return entrega el valor al lugar donde se llamó al método.',
                },
              ],
            },
            {
              title: 'Parámetros opcionales y con nombre',
              contentMarkdown: `## Métodos flexibles

Puedes dar un valor por defecto a un parámetro. Si quien llama no lo pasa, se usa el valor por defecto. También puedes pasar argumentos por nombre para que la llamada sea más legible.

\`\`\`csharp
static int Potencia(int baseNum, int exponente = 2)
{
    int resultado = 1;
    for (int i = 0; i < exponente; i++)
    {
        resultado *= baseNum;
    }
    return resultado;
}

Console.WriteLine(Potencia(3));          // 9
Console.WriteLine(Potencia(2, 3));       // 8
\`\`\`

Los parámetros opcionales van después de los obligatorios. Los argumentos con nombre (\`Potencia(exponente: 3, baseNum: 2)\`) evitan confusiones cuando hay varios valores del mismo tipo.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Dónde deben ir los parámetros opcionales?',
                  options: ['Antes de los obligatorios', 'Después de los obligatorios', 'En otro método', 'Solo en Main'],
                  answerIndex: 1,
                  explanation: 'C# exige que los parámetros con valor por defecto vayan al final.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la palabra que permite llamar Potencia(baseNum: 2, exponente: 3): argumentos con ___',
                  answer: 'nombre',
                  explanation: 'Se llaman argumentos con nombre y hacen la llamada más explícita.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: el mayor de dos',
            instructions: 'Crea un método static int Mayor(int a, int b) que devuelva el mayor y muestra el resultado para 14 y 27.',
            starterCode: `using System;

class Program
{
    static int Mayor(int a, int b)
    {
        // Devuelve el mayor.
        return 0;
    }

    static void Main()
    {
        Console.WriteLine(Mayor(14, 27));
    }
}`,
            solutionCode: `using System;

class Program
{
    static int Mayor(int a, int b)
    {
        if (a > b)
        {
            return a;
        }
        return b;
    }

    static void Main()
    {
        Console.WriteLine(Mayor(14, 27));
    }
}`,
            expectedOutput: '27',
          },
        },
        {
          key: 'cs-recursion',
          lessons: [
            {
              title: 'Sobrecarga, ref y out',
              contentMarkdown: `## Varias formas de llamar a un método

La **sobrecarga** permite tener varios métodos con el mismo nombre si cambian sus parámetros. \`ref\` pasa una variable para que el método pueda modificarla; \`out\` se usa cuando el método asigna el valor.

\`\`\`csharp
static int Sumar(int a, int b) { return a + b; }
static double Sumar(double a, double b) { return a + b; }

static void Duplicar(ref int valor)
{
    valor *= 2;
}

static bool IntentarNumero(string texto, out int numero)
{
    return int.TryParse(texto, out numero);
}
\`\`\`

Con \`out\`, la variable debe asignarse dentro del método antes de salir. Esta técnica permite devolver un resultado y además indicar si la operación funcionó.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué permite la sobrecarga de métodos?',
                  options: ['Mismo nombre con distintos parámetros', 'Cambiar el tipo de retorno solamente', 'Llamar a un método sin parámetros', 'Borrar métodos'],
                  answerIndex: 0,
                  explanation: 'La sobrecarga distingue métodos por su lista de parámetros.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el modificador que permite devolver un valor extra: bool Intentar(string t, ___ int n)',
                  answer: 'out',
                  explanation: 'out indica que el parámetro se asigna dentro del método.',
                },
              ],
            },
            {
              title: 'Recursión paso a paso',
              contentMarkdown: `## Una función que se llama a sí misma

La recursión resuelve un problema dividiéndolo en una versión más pequeña del mismo problema. Necesita un **caso base** que detenga las llamadas y un **caso recursivo** que se acerque a la base.

\`\`\`csharp
static int Factorial(int n)
{
    if (n <= 1) return 1;
    return n * Factorial(n - 1);
}

Console.WriteLine(Factorial(5)); // 120
\`\`\`

Sin caso base, la pila de llamadas crece hasta desbordarse. La recursión es elegante para árboles y divisiones, pero para bucles simples suele ser más claro un \`for\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué detiene una recursión?',
                  options: ['El caso recursivo', 'El caso base', 'El return void', 'El compilador'],
                  answerIndex: 1,
                  explanation: 'El caso base es la condición que ya no vuelve a llamar al método.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena el caso base y el paso recursivo del factorial.',
                  pieces: [
                    'if (n <= 1) return 1;',
                    'return n * Factorial(n - 1);',
                  ],
                  explanation: 'Primero se comprueba el caso base y después se hace la llamada recursiva.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: factorial recursivo',
            instructions: 'Escribe un método recursivo static int Factorial(int n) y muestra Factorial(6).',
            starterCode: `using System;

class Program
{
    static int Factorial(int n)
    {
        // Caso base y caso recursivo.
        return 1;
    }

    static void Main()
    {
        Console.WriteLine(Factorial(6));
    }
}`,
            solutionCode: `using System;

class Program
{
    static int Factorial(int n)
    {
        if (n <= 1)
        {
            return 1;
        }
        return n * Factorial(n - 1);
    }

    static void Main()
    {
        Console.WriteLine(Factorial(6));
    }
}`,
            expectedOutput: '720',
          },
        },
      ],
    },
    {
      key: 'cs-colecciones',
      levels: [
        {
          key: 'cs-arrays-list',
          lessons: [
            {
              title: 'Arrays de tamaño fijo',
              contentMarkdown: `## Muchos valores en una sola variable

Un array guarda varios valores del mismo tipo en posiciones numeradas desde 0. Su tamaño se fija al crearlo y se consulta con \`Length\`.

\`\`\`csharp
int[] vidas = { 3, 5, 2 };
Console.WriteLine(vidas[0]);      // 3
Console.WriteLine(vidas.Length);  // 3

for (int i = 0; i < vidas.Length; i++)
{
    Console.WriteLine(vidas[i]);
}
\`\`\`

Si intentas leer \`vidas[3]\` cuando solo hay tres posiciones, obtienes una excepción. Recorrer con \`for\` te da el índice; \`foreach\` es más corto cuando solo necesitas los valores.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Cuál es el primer índice de un array en C#?',
                  options: ['1', '0', '-1', 'Depende del tamaño'],
                  answerIndex: 1,
                  explanation: 'Los arrays de C# empiezan en el índice 0.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la propiedad con el tamaño del array: vidas.___',
                  answer: 'Length',
                  explanation: 'Length devuelve cuántas posiciones tiene el array.',
                },
              ],
            },
            {
              title: 'List<T> que crece',
              contentMarkdown: `## Colecciones dinámicas

\`List<T>\` es una lista que crece y se encoge. Necesita \`using System.Collections.Generic;\`. Sus operaciones principales son \`Add\`, \`Remove\` y \`Count\`.

\`\`\`csharp
List<string> heroes = new List<string>();
heroes.Add("Nova");
heroes.Add("Lumen");
heroes.Remove("Lumen");

Console.WriteLine(heroes.Count); // 1
foreach (string heroe in heroes)
{
    Console.WriteLine(heroe);
}
\`\`\`

\`List<T>\` es la colección por defecto cuando no sabes cuántos elementos tendrás. Para búsquedas por clave usa un diccionario; para datos que nunca cambian, un array es suficiente.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método añade un elemento al final de una List?',
                  options: ['Push', 'Add', 'InsertLast', 'Append'],
                  answerIndex: 1,
                  explanation: 'Add agrega un elemento al final de la lista.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la propiedad con la cantidad de elementos: heroes.___',
                  answer: 'Count',
                  explanation: 'Count devuelve cuántos elementos tiene la lista.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: promedio del equipo',
            instructions: 'Crea una List<int> con 10, 20 y 30, calcula el promedio y muéstralo como 20.',
            starterCode: `using System;
using System.Collections.Generic;

class Program
{
    static void Main()
    {
        List<int> puntos = new List<int> { 10, 20, 30 };
        // Calcula y muestra el promedio.
    }
}`,
            solutionCode: `using System;
using System.Collections.Generic;

class Program
{
    static void Main()
    {
        List<int> puntos = new List<int> { 10, 20, 30 };
        int suma = 0;
        foreach (int punto in puntos)
        {
            suma += punto;
        }
        Console.WriteLine(suma / puntos.Count);
    }
}`,
            expectedOutput: '20',
          },
        },
        {
          key: 'cs-diccionarios',
          lessons: [
            {
              title: 'Dictionary clave-valor',
              contentMarkdown: `## Buscar por nombre, no por posición

Un \`Dictionary<TKey, TValue>\` asocia una clave única con un valor. Es ideal para inventarios, puntuaciones por jugador o traducciones.

\`\`\`csharp
Dictionary<string, int> monedas = new Dictionary<string, int>();
monedas["Nova"] = 120;
monedas["Lumen"] = 80;

int valor;
if (monedas.TryGetValue("Nova", out valor))
{
    Console.WriteLine(valor);
}
\`\`\`

\`TryGetValue\` evita una excepción cuando la clave no existe. Si accedes con \`monedas["Zed"]\` y no está, el programa falla. Para recorrerlo usa \`foreach (var par in monedas)\` y lee \`par.Key\` y \`par.Value\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método consulta una clave sin lanzar excepción si no existe?',
                  options: ['Get', 'Find', 'TryGetValue', 'Contains'],
                  answerIndex: 2,
                  explanation: 'TryGetValue devuelve false cuando la clave no existe.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el tipo de la clave en un diccionario de nombres a puntos: Dictionary<___, int>',
                  answer: 'string',
                  explanation: 'Si las claves son nombres, el tipo de clave es string.',
                },
              ],
            },
            {
              title: 'HashSet y operaciones de conjunto',
              contentMarkdown: `## Sin duplicados

Un \`HashSet<T>\` guarda valores únicos y responde muy rápido a \`Contains\`. Sirve para eliminar duplicados y comparar grupos.

\`\`\`csharp
HashSet<string> visitados = new HashSet<string>();
visitados.Add("bosque");
visitados.Add("bosque"); // se ignora
Console.WriteLine(visitados.Count); // 1

HashSet<int> a = new HashSet<int> { 1, 2, 3 };
HashSet<int> b = new HashSet<int> { 3, 4 };
a.UnionWith(b);       // { 1, 2, 3, 4 }
a.IntersectWith(b);   // { 3, 4 }
\`\`\`

Usa \`HashSet\` cuando la pregunta sea "¿está o no está?" y no necesites orden ni posición. Para pares clave-valor, el diccionario sigue siendo la herramienta correcta.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué pasa si añades un valor repetido a un HashSet?',
                  options: ['Se duplica', 'Se ignora', 'Lanza error', 'Se reemplaza por null'],
                  answerIndex: 1,
                  explanation: 'Un HashSet mantiene valores únicos, así que ignora el duplicado.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena las líneas para crear un HashSet y añadir dos valores.',
                  pieces: [
                    'HashSet<int> ids = new HashSet<int>();',
                    'ids.Add(1);',
                    'ids.Add(2);',
                    'Console.WriteLine(ids.Count);',
                  ],
                  explanation: 'Primero se crea el conjunto, luego se añaden valores y al final se consulta.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: inventario de pociones',
            instructions: 'Crea un Dictionary<string,int> con poción=3 y elixir=1. Muestra la cantidad de pociones.',
            starterCode: `using System;
using System.Collections.Generic;

class Program
{
    static void Main()
    {
        Dictionary<string, int> inventario = new Dictionary<string, int>();
        // Añade poción y elixir, muestra la poción.
    }
}`,
            solutionCode: `using System;
using System.Collections.Generic;

class Program
{
    static void Main()
    {
        Dictionary<string, int> inventario = new Dictionary<string, int>();
        inventario["poción"] = 3;
        inventario["elixir"] = 1;
        Console.WriteLine(inventario["poción"]);
    }
}`,
            expectedOutput: '3',
          },
        },
      ],
    },
    {
      key: 'cs-texto',
      levels: [
        {
          key: 'cs-strings',
          lessons: [
            {
              title: 'Cortar, buscar y unir texto',
              contentMarkdown: `## El texto también se procesa

Un \`string\` es una secuencia de caracteres. \`Length\`, \`Substring\`, \`IndexOf\`, \`Replace\`, \`Split\` y \`Trim\` son las herramientas del día a día.

\`\`\`csharp
string frase = "  hola mundo  ";
string limpia = frase.Trim();
string[] partes = limpia.Split(' ');
Console.WriteLine(limpia.ToUpper());
Console.WriteLine(partes[0]);
Console.WriteLine(limpia.IndexOf("mundo"));
\`\`\`

Los índices empiezan en 0 y \`Substring(inicio, cantidad)\` puede lanzar excepción si te pasas del final. \`Split\` devuelve un array; \`Join\` hace el camino inverso.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué devuelve "abc".Substring(1, 2)?',
                  options: ['"a"', '"bc"', '"b"', '"abc"'],
                  answerIndex: 1,
                  explanation: 'Desde la posición 1 toma dos caracteres: "bc".',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que separa un texto por un carácter: texto.___(",")',
                  answer: 'Split',
                  explanation: 'Split divide el string y devuelve un array de partes.',
                },
              ],
            },
            {
              title: 'StringBuilder e inmutabilidad',
              contentMarkdown: `## Construir texto sin desperdiciar memoria

Los \`string\` son **inmutables**: cada operación crea un texto nuevo. Si concatenas miles de veces en un bucle, generas mucha basura para el recolector.

\`\`\`csharp
using System.Text;

StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 3; i++)
{
    sb.Append(i);
    sb.Append("-");
}
Console.WriteLine(sb.ToString()); // 1-2-3-
\`\`\`

\`StringBuilder\` mantiene un búfer que crece y solo se convierte en \`string\` al final con \`ToString()\`. Úsalo para bucles grandes; para dos o tres concatenaciones, el \`+\` es más claro.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Por qué conviene StringBuilder en bucles grandes?',
                  options: ['Porque ordena el texto', 'Porque evita crear muchos strings', 'Porque comprime el texto', 'Porque usa menos tipos'],
                  answerIndex: 1,
                  explanation: 'StringBuilder reutiliza un búfer en vez de crear un string por cada operación.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que añade texto al StringBuilder: sb.___("hola");',
                  answer: 'Append',
                  explanation: 'Append agrega texto al final del búfer.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: invierte la palabra',
            instructions: 'Recorre la palabra "codequest" de atrás hacia adelante con un StringBuilder y muestra el resultado.',
            starterCode: `using System;
using System.Text;

class Program
{
    static void Main()
    {
        string palabra = "codequest";
        // Invierte la palabra.
    }
}`,
            solutionCode: `using System;
using System.Text;

class Program
{
    static void Main()
    {
        string palabra = "codequest";
        StringBuilder invertida = new StringBuilder();
        for (int i = palabra.Length - 1; i >= 0; i--)
        {
            invertida.Append(palabra[i]);
        }
        Console.WriteLine(invertida.ToString());
    }
}`,
            expectedOutput: 'tseuqedoc',
          },
        },
        {
          key: 'cs-fechas',
          lessons: [
            {
              title: 'DateTime y TimeSpan',
              contentMarkdown: `## El tiempo como dato

\`DateTime\` representa un instante y \`TimeSpan\` una duración. Puedes sumar días, comparar fechas y obtener partes como el año o el día de la semana.

\`\`\`csharp
DateTime inicio = new DateTime(2026, 12, 1);
DateTime fin = new DateTime(2026, 12, 25);
TimeSpan diferencia = fin - inicio;
Console.WriteLine(diferencia.Days); // 24
Console.WriteLine(fin.DayOfWeek);
\`\`\`

Restar dos \`DateTime\` produce un \`TimeSpan\`. \`AddDays\` devuelve una fecha nueva: las fechas también son inmutables. Para "ahora" usa \`DateTime.Now\` o \`DateTime.UtcNow\` según el contexto.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué tipo representa una duración?',
                  options: ['DateTime', 'TimeSpan', 'Duration', 'Clock'],
                  answerIndex: 1,
                  explanation: 'TimeSpan guarda una diferencia de tiempo.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la propiedad con los días de un TimeSpan: diferencia.___',
                  answer: 'Days',
                  explanation: 'Days devuelve la parte de días de la duración.',
                },
              ],
            },
            {
              title: 'Formatos y cultura',
              contentMarkdown: `## La misma fecha, muchos idiomas

\`ToString\` acepta patrones de formato. \`"yyyy-MM-dd"\` produce una fecha ordenable; \`"dd/MM/yyyy"\` es habitual en español. La **cultura** decide cómo se escriben números y meses.

\`\`\`csharp
using System.Globalization;

DateTime hoy = new DateTime(2026, 12, 1);
Console.WriteLine(hoy.ToString("yyyy-MM-dd"));
Console.WriteLine(hoy.ToString("dd/MM/yyyy"));

double precio = 12.5;
Console.WriteLine(precio.ToString(CultureInfo.InvariantCulture));
\`\`\`

Usa \`InvariantCulture\` cuando guardes datos o hables con otros sistemas: evita que una coma decimal se interprete mal según el país. Reserva la cultura local para mostrar al usuario.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué formato produce 2026-12-01?',
                  options: ['dd/MM/yyyy', 'yyyy-MM-dd', 'MM-dd-yyyy', 'yyyy/MM/dd'],
                  answerIndex: 1,
                  explanation: 'El patrón yyyy-MM-dd produce año-mes-día con guiones.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la cultura que no depende del país: CultureInfo.___',
                  answer: 'InvariantCulture',
                  explanation: 'InvariantCulture usa reglas neutras y estables.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: cuenta regresiva',
            instructions: 'Calcula los días entre el 1 de diciembre de 2026 y el 25 de diciembre de 2026. Muestra solo el número de días.',
            starterCode: `using System;

class Program
{
    static void Main()
    {
        DateTime inicio = new DateTime(2026, 12, 1);
        DateTime fin = new DateTime(2026, 12, 25);
        // Muestra los días de diferencia.
    }
}`,
            solutionCode: `using System;

class Program
{
    static void Main()
    {
        DateTime inicio = new DateTime(2026, 12, 1);
        DateTime fin = new DateTime(2026, 12, 25);
        TimeSpan diferencia = fin - inicio;
        Console.WriteLine(diferencia.Days);
    }
}`,
            expectedOutput: '24',
          },
        },
      ],
    },
    {
      key: 'cs-poo',
      levels: [
        {
          key: 'cs-clases',
          lessons: [
            {
              title: 'Clases, campos y objetos',
              contentMarkdown: `## Moldes y criaturas

Una **clase** es un molde que define datos (campos) y comportamiento (métodos). Un **objeto** es una instancia creada con \`new\`. Cada objeto tiene su propia copia de los campos.

\`\`\`csharp
class Heroe
{
    public string Nombre;
    public int Vida = 100;

    public void RecibirDanio(int cantidad)
    {
        Vida -= cantidad;
    }
}

Heroe nova = new Heroe();
nova.Nombre = "Nova";
nova.RecibirDanio(30);
Console.WriteLine(nova.Vida); // 70
\`\`\`

Los campos públicos exponen el estado a cualquiera. Más adelante los protegeremos con propiedades y modificadores de acceso. Por ahora, observa cómo el método cambia solo el objeto sobre el que se llama.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué palabra crea una instancia de una clase?',
                  options: ['class', 'new', 'this', 'instance'],
                  answerIndex: 1,
                  explanation: 'new reserva memoria y llama al constructor del objeto.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena las piezas de una clase mínima.',
                  pieces: [
                    'class Mascota',
                    '{',
                    '    public string Nombre;',
                    '}',
                  ],
                  explanation: 'La clase abre con su nombre, luego las llaves y los miembros.',
                },
              ],
            },
            {
              title: 'Constructores y miembros static',
              contentMarkdown: `## Nacer con datos

Un **constructor** tiene el mismo nombre que la clase y se ejecuta al usar \`new\`. Sirve para dejar el objeto en un estado válido desde el primer momento.

\`\`\`csharp
class Heroe
{
    public string Nombre;
    public int Vida;

    public Heroe(string nombre, int vida)
    {
        Nombre = nombre;
        Vida = vida;
    }
}

Heroe nova = new Heroe("Nova", 120);
\`\`\`

Un miembro \`static\` pertenece a la clase, no a un objeto concreto. \`Math.Max\` es un ejemplo: no necesitas crear un \`Math\` para usarlo. Usa \`static\` para utilidades sin estado propio.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Cuándo se ejecuta un constructor?',
                  options: ['Al declarar la clase', 'Al usar new', 'Al compilar', 'Solo si se llama a Main'],
                  answerIndex: 1,
                  explanation: 'El constructor se ejecuta al crear cada instancia con new.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la creación de un héroe con el constructor: Heroe h = ___ Heroe("Nova", 100);',
                  answer: 'new',
                  explanation: 'new invoca el constructor y devuelve el objeto.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: clase Heroe',
            instructions: 'Crea una clase Heroe con Nombre y Vida, un constructor y un método RecibirDanio. Muestra la vida final de Nova tras recibir 25 de daño desde 100.',
            starterCode: `using System;

class Heroe
{
    public string Nombre;
    public int Vida;

    // Constructor y método RecibirDanio.
}

class Program
{
    static void Main()
    {
        // Crea a Nova y muestra su vida.
    }
}`,
            solutionCode: `using System;

class Heroe
{
    public string Nombre;
    public int Vida;

    public Heroe(string nombre, int vida)
    {
        Nombre = nombre;
        Vida = vida;
    }

    public void RecibirDanio(int cantidad)
    {
        Vida -= cantidad;
    }
}

class Program
{
    static void Main()
    {
        Heroe nova = new Heroe("Nova", 100);
        nova.RecibirDanio(25);
        Console.WriteLine(nova.Vida);
    }
}`,
            expectedOutput: '75',
          },
        },
        {
          key: 'cs-propiedades',
          lessons: [
            {
              title: 'Propiedades autoimplementadas',
              contentMarkdown: `## Puertas con control

Una **propiedad** parece un campo, pero en realidad usa métodos \`get\` y \`set\`. Las propiedades autoimplementadas son la forma corta de exponer datos con control de acceso.

\`\`\`csharp
class Heroe
{
    public string Nombre { get; set; }
    public int Vida { get; private set; }

    public Heroe(string nombre)
    {
        Nombre = nombre;
        Vida = 100;
    }

    public void Curar(int cantidad)
    {
        Vida += cantidad;
    }
}
\`\`\`

\`private set\` permite leer la vida desde fuera pero solo la clase puede cambiarla. Ese es el primer paso de la **encapsulación**: proteger las reglas del objeto.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué permite private set en una propiedad?',
                  options: ['Leer desde fuera y escribir solo dentro', 'Escribir desde fuera', 'Nada', 'Crear otra clase'],
                  answerIndex: 0,
                  explanation: 'private set restringe la escritura a la propia clase.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la propiedad automática: public string Nombre { ___; set; }',
                  answer: 'get',
                  explanation: 'get devuelve el valor de la propiedad.',
                },
              ],
            },
            {
              title: 'Campos privados y validación',
              contentMarkdown: `## Reglas dentro del objeto

Cuando una propiedad necesita validar, usamos un campo privado de respaldo (backing field). Así el objeto nunca queda en un estado imposible.

\`\`\`csharp
class Heroe
{
    private int nivel = 1;

    public int Nivel
    {
        get { return nivel; }
        set
        {
            if (value < 1) nivel = 1;
            else if (value > 99) nivel = 99;
            else nivel = value;
        }
    }
}
\`\`\`

\`value\` es el valor que llega al \`set\`. Validar aquí centraliza la regla: no importa cuántos lugares intenten cambiar el nivel, siempre pasará por el mismo control.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué palabra representa el valor entrante en un set?',
                  options: ['input', 'value', 'data', 'set'],
                  answerIndex: 1,
                  explanation: 'Dentro de set, value contiene el nuevo valor.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el campo que no debe verse desde fuera: ___ int nivel = 1;',
                  answer: 'private',
                  explanation: 'private oculta el campo fuera de la clase.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: nivel con límites',
            instructions: 'Crea una clase Heroe con una propiedad Nivel que limite el valor entre 1 y 99. Asigna 150 y muestra el nivel resultante.',
            starterCode: `using System;

class Heroe
{
    private int nivel = 1;

    public int Nivel
    {
        // Implementa get y set con límites.
    }
}

class Program
{
    static void Main()
    {
        Heroe nova = new Heroe();
        nova.Nivel = 150;
        Console.WriteLine(nova.Nivel);
    }
}`,
            solutionCode: `using System;

class Heroe
{
    private int nivel = 1;

    public int Nivel
    {
        get { return nivel; }
        set
        {
            if (value < 1) nivel = 1;
            else if (value > 99) nivel = 99;
            else nivel = value;
        }
    }
}

class Program
{
    static void Main()
    {
        Heroe nova = new Heroe();
        nova.Nivel = 150;
        Console.WriteLine(nova.Nivel);
    }
}`,
            expectedOutput: '99',
          },
        },
      ],
    },
    {
      key: 'cs-poo-avanzada',
      levels: [
        {
          key: 'cs-herencia',
          lessons: [
            {
              title: 'Herencia y base',
              contentMarkdown: `## Compartir lo común

Una clase puede **heredar** de otra con \`:\`. La clase hija recibe los miembros accesibles de la base y puede añadir o sobrescribir comportamiento con \`virtual\` y \`override\`.

\`\`\`csharp
class Personaje
{
    public string Nombre { get; set; }
    public virtual string Saludo()
    {
        return "Hola, soy " + Nombre;
    }
}

class Mago : Personaje
{
    public override string Saludo()
    {
        return "Soy el mago " + Nombre;
    }
}
\`\`\`

La herencia modela una relación "es un". No la uses solo para reutilizar código: si la relación no existe, la composición suele ser mejor. \`base()\` llama al constructor de la clase padre.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué palabra permite que un método se sobrescriba?',
                  options: ['override', 'virtual', 'base', 'sealed'],
                  answerIndex: 1,
                  explanation: 'virtual habilita la sobrescritura; override la implementa en la hija.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la palabra que sobrescribe el método en la clase hija: public ___ string Saludo()',
                  answer: 'override',
                  explanation: 'override reemplaza la implementación virtual de la base.',
                },
              ],
            },
            {
              title: 'Polimorfismo y casting',
              contentMarkdown: `## Un tipo, muchas formas

El polimorfismo permite tratar objetos diferentes a través de una referencia común. Una variable de tipo base puede apuntar a una instancia derivada y ejecutar la versión sobrescrita del método.

\`\`\`csharp
Personaje p = new Mago();
Console.WriteLine(p.Saludo()); // usa la versión de Mago

if (p is Mago)
{
    Mago m = (Mago)p;
    Console.WriteLine(m.Saludo());
}

Mago seguro = p as Mago;
if (seguro != null) Console.WriteLine("Es mago");
\`\`\`

\`is\` comprueba el tipo, \`as\` devuelve \`null\` si no coincide. Evita casting a ciegas: si el objeto no es del tipo esperado, lanzarás una excepción.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué devuelve as si el tipo no coincide?',
                  options: ['Una excepción', 'null', 'false', 'El objeto base'],
                  answerIndex: 1,
                  explanation: 'as devuelve null cuando la conversión no es posible.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena la comprobación segura de tipo.',
                  pieces: [
                    'if (p is Mago)',
                    '{',
                    '    Mago m = (Mago)p;',
                    '}',
                  ],
                  explanation: 'Primero se comprueba con is y luego se hace el casting dentro del bloque.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: animales que hablan',
            instructions: 'Crea una clase Animal con un método virtual Hablar que devuelva "...", y una clase Perro que lo sobrescriba con "Guau". Recorre una lista con ambos y muestra cada sonido.',
            starterCode: `using System;
using System.Collections.Generic;

class Animal
{
    public virtual string Hablar()
    {
        return "...";
    }
}

class Perro : Animal
{
    // Sobrescribe Hablar.
}

class Program
{
    static void Main()
    {
        List<Animal> animales = new List<Animal> { new Animal(), new Perro() };
        // Muestra los sonidos.
    }
}`,
            solutionCode: `using System;
using System.Collections.Generic;

class Animal
{
    public virtual string Hablar()
    {
        return "...";
    }
}

class Perro : Animal
{
    public override string Hablar()
    {
        return "Guau";
    }
}

class Program
{
    static void Main()
    {
        List<Animal> animales = new List<Animal> { new Animal(), new Perro() };
        foreach (Animal animal in animales)
        {
            Console.WriteLine(animal.Hablar());
        }
    }
}`,
            expectedOutput: '...\nGuau',
          },
        },
        {
          key: 'cs-interfaces',
          lessons: [
            {
              title: 'Interfaces como contrato',
              contentMarkdown: `## Firmar un contrato

Una **interfaz** declara qué métodos debe tener una clase, pero no los implementa. Una clase puede implementar varias interfaces, lo que permite combinar capacidades.

\`\`\`csharp
interface IVolador
{
    void Volar();
}

class Dragon : IVolador
{
    public void Volar()
    {
        Console.WriteLine("El dragón despliega sus alas");
    }
}
\`\`\`

Programar contra una interfaz reduce el acoplamiento: el código que llama solo necesita saber que existe \`Volar()\`, no cómo lo hace cada criatura. Es la base de los puertos y adaptadores que verás más adelante.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Cuántas interfaces puede implementar una clase en C#?',
                  options: ['Solo una', 'Dos como máximo', 'Varias', 'Ninguna'],
                  answerIndex: 2,
                  explanation: 'C# permite implementar múltiples interfaces, aunque solo hereda de una clase.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la palabra que declara un contrato: ___ IVolador { void Volar(); }',
                  answer: 'interface',
                  explanation: 'interface define un contrato sin implementación.',
                },
              ],
            },
            {
              title: 'Abstractas vs interfaces',
              contentMarkdown: `## Qué compartir y qué exigir

Una **clase abstracta** puede tener código compartido y miembros abstractos que las hijas deben implementar. Una **interfaz** solo define el contrato (aunque puede tener miembros con implementación por defecto en C# moderno).

\`\`\`csharp
abstract class Forma
{
    public abstract double Area();

    public string Describir()
    {
        return "Área: " + Area();
    }
}

class Cuadrado : Forma
{
    public double Lado { get; set; }
    public override double Area()
    {
        return Lado * Lado;
    }
}
\`\`\`

Usa una clase abstracta cuando varias clases comparten estado o lógica base; usa una interfaz cuando solo necesitas garantizar un comportamiento común.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué puede tener una clase abstracta que una interfaz clásica no?',
                  options: ['Métodos', 'Estado y código compartido', 'Nombres', 'Constructores'],
                  answerIndex: 1,
                  explanation: 'La clase abstracta puede tener campos y métodos ya implementados.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el modificador que exige implementar el método en las hijas: public ___ double Area();',
                  answer: 'abstract',
                  explanation: 'abstract declara un miembro sin implementación.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: área con contrato',
            instructions: 'Crea una interfaz IForma con double Area() y una clase Cuadrado que implemente el área. Muestra el área de un cuadrado de lado 6.',
            starterCode: `using System;

interface IForma
{
    double Area();
}

class Cuadrado : IForma
{
    public double Lado { get; set; }

    // Implementa Area.
}

class Program
{
    static void Main()
    {
        Cuadrado c = new Cuadrado { Lado = 6 };
        Console.WriteLine(c.Area());
    }
}`,
            solutionCode: `using System;

interface IForma
{
    double Area();
}

class Cuadrado : IForma
{
    public double Lado { get; set; }

    public double Area()
    {
        return Lado * Lado;
    }
}

class Program
{
    static void Main()
    {
        Cuadrado c = new Cuadrado { Lado = 6 };
        Console.WriteLine(c.Area());
    }
}`,
            expectedOutput: '36',
          },
        },
      ],
    },
  ],
};
