export default {
  modules: [
    {
      key: 'py-fundamentos',
      levels: [
        {
          key: 'py-variables',
          lessons: [
            {
              title: 'Variables sin declarar tipo',
              contentMarkdown: `## El valor trae su tipo

En Python no declaras el tipo: la variable apunta a un objeto y el objeto sabe qué es. Puedes comprobarlo con \`type()\`.

\`\`\`python
vida = 100          # int
precio = 19.99      # float
activo = True       # bool
nombre = "Nova"     # str
nada = None         # ausencia de valor
print(type(vida))
\`\`\`

Python es de tipado dinámico, pero no de tipado libre: \`"3" + 4\` falla porque no se pueden sumar texto y número. El tipo se revisa al ejecutar, no al compilar.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué tipo tiene el valor 3.14?',
                  options: ['int', 'float', 'str', 'bool'],
                  answerIndex: 1,
                  explanation: 'Los números con decimales son float.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la función que muestra el tipo: print(___(edad))',
                  answer: 'type',
                  explanation: 'type() devuelve el tipo del objeto.',
                },
              ],
            },
            {
              title: 'Conversión y f-strings',
              contentMarkdown: `## Convertir y mostrar

\`int()\`, \`float()\` y \`str()\` convierten entre tipos. Las **f-strings** insertan expresiones dentro del texto con llaves.

\`\`\`python
edad = int("12")
altura = float("1.65")
mensaje = f"{nombre} tiene {edad} años"
print(mensaje)
print(f"El doble de {edad} es {edad * 2}")
\`\`\`

\`int("doce")\` lanza \`ValueError\`. Para convertir sin romper el programa, valida antes o usa \`try/except\`. Las f-strings son la forma preferida de construir texto en Python moderno.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué produce f"{2 + 2}"?',
                  options: ['"2 + 2"', '"4"', '4', 'Error'],
                  answerIndex: 1,
                  explanation: 'La f-string evalúa la expresión y la convierte a texto.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la conversión de texto a entero: numero = ___("42")',
                  answer: 'int',
                  explanation: 'int() convierte una cadena numérica en entero.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: ficha con f-string',
            instructions: 'Crea nombre="Nova", edad=12 y energia=80. Muestra: Nova tiene 12 años y 80 de energía',
            starterCode: `nombre = "Nova"
edad = 12
energia = 80
# Muestra la ficha con una f-string.
`,
            solutionCode: `nombre = "Nova"
edad = 12
energia = 80
print(f"{nombre} tiene {edad} años y {energia} de energía")
`,
            expectedOutput: 'Nova tiene 12 años y 80 de energía',
          },
        },
        {
          key: 'py-numeros-texto',
          lessons: [
            {
              title: 'Aritmética de Python',
              contentMarkdown: `## Operadores que conviene conocer

\`+\`, \`-\`, \`*\`, \`/\` y \`%\` funcionan como esperas. \`//\` es la división entera y \`**\` la potencia. La división normal siempre devuelve \`float\`.

\`\`\`python
print(7 / 2)    # 3.5
print(7 // 2)   # 3
print(7 % 2)    # 1
print(2 ** 5)   # 32
\`\`\`

\`%\` sirve para saber si un número es par o para ciclar índices. Los paréntesis mandan sobre la precedencia. Python no desborda enteros: crecen tanto como haga falta.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Cuánto vale 9 // 4?',
                  options: ['2.25', '2', '3', '1'],
                  answerIndex: 1,
                  explanation: '// descarta la parte decimal y devuelve 2.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la potencia de 2 elevado a 5: 2 ___ 5',
                  answer: '**',
                  explanation: 'El operador ** calcula potencias.',
                },
              ],
            },
            {
              title: 'print, input y formato',
              contentMarkdown: `## Entrada y salida

\`print\` acepta varios valores y los separa con espacio. \`input\` siempre devuelve texto; si necesitas un número, conviértelo. \`sep\` y \`end\` controlan la salida.

\`\`\`python
nombre = input("¿Cómo te llamas? ")
print("Hola", nombre, sep=", ")
print("Cargando", end="...")
print("listo")
\`\`\`

Los laboratorios no piden datos por teclado para que la salida sea predecible; usan valores fijos. En tus programas reales, valida siempre lo que llega de \`input\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué tipo devuelve input()?',
                  options: ['int', 'float', 'str', 'bool'],
                  answerIndex: 2,
                  explanation: 'input siempre devuelve una cadena de texto.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el parámetro que evita el salto de línea: print("Hola", end="") → print("Hola", ___="")',
                  answer: 'end',
                  explanation: 'end controla qué se imprime al final en lugar de un salto de línea.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: área del castillo',
            instructions: 'Calcula el área y el perímetro de un rectángulo de 8 por 5. Muestra Area: 40 y Perimetro: 26 en dos líneas.',
            starterCode: `ancho = 8
alto = 5
# Calcula y muestra área y perímetro.
`,
            solutionCode: `ancho = 8
alto = 5
print(f"Area: {ancho * alto}")
print(f"Perimetro: {2 * (ancho + alto)}")
`,
            expectedOutput: 'Area: 40\nPerimetro: 26',
          },
        },
      ],
    },
    {
      key: 'py-control',
      levels: [
        {
          key: 'py-decisiones',
          lessons: [
            {
              title: 'if, elif y else',
              contentMarkdown: `## Decidir con sangría

Python usa **indentación** para delimitar bloques. \`if\`, \`elif\` y \`else\` se evalúan en orden; el primero verdadero gana.

\`\`\`python
energia = 35
if energia >= 80:
    print("Listo")
elif energia >= 30:
    print("Puedo continuar")
else:
    print("Necesito descansar")
\`\`\`

No hay llaves: cuatro espacios marcan el bloque. Una sangría inconsistente produce \`IndentationError\`. Las condiciones se combinan con \`and\`, \`or\` y \`not\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué delimita un bloque en Python?',
                  options: ['Llaves', 'Paréntesis', 'Indentación', 'Punto y coma'],
                  answerIndex: 2,
                  explanation: 'Python usa la indentación para agrupar instrucciones.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la rama intermedia: if x > 10: ... ___ x > 5: ...',
                  answer: 'elif',
                  explanation: 'elif añade otra condición cuando la primera falla.',
                },
              ],
            },
            {
              title: 'Truthiness y match',
              contentMarkdown: `## Valores que cuentan como verdaderos

En Python, \`0\`, \`""\`, \`[]\`, \`{}\` y \`None\` se consideran falsos. Casi todo lo demás es verdadero. \`match/case\` compara patrones de forma clara.

\`\`\`python
opcion = "atacar"

if opcion:
    print("Hay una acción")

match opcion:
    case "atacar":
        print("¡Al ataque!")
    case "defender":
        print("Escudo arriba")
    case _:
        print("Acción desconocida")
\`\`\`

\`match\` no es un switch disfrazado: puede desestructurar datos y aplicar guardas con \`if\`. El caso \`_\` actúa como comodín.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué valor se considera falso?',
                  options: ['"0"', '[]', '1', '"False"'],
                  answerIndex: 1,
                  explanation: 'Una lista vacía es falsa; el texto "0" es verdadero.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el comodín de match: case ___: print("otro")',
                  answer: '_',
                  explanation: 'El guion bajo coincide con cualquier valor restante.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: clasifica la edad',
            instructions: 'Con edad=15, muestra Niño si es menor de 13, Adolescente si es menor de 18, o Adulto en otro caso.',
            starterCode: `edad = 15
# Clasifica la edad.
`,
            solutionCode: `edad = 15
if edad < 13:
    print("Niño")
elif edad < 18:
    print("Adolescente")
else:
    print("Adulto")
`,
            expectedOutput: 'Adolescente',
          },
        },
        {
          key: 'py-bucles',
          lessons: [
            {
              title: 'for y range',
              contentMarkdown: `## Recorrer secuencias

\`for\` recorre cualquier iterable: listas, textos, rangos. \`range(inicio, fin, paso)\` genera números sin crear una lista completa.

\`\`\`python
for i in range(1, 4):
    print(i)

for letra in "Nova":
    print(letra)

for i in range(10, 0, -2):
    print(i)
\`\`\`

\`range(4)\` produce 0, 1, 2 y 3: el final no se incluye. Para recorrer con índice usa \`enumerate\`, que devuelve posición y valor a la vez.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué números produce range(1, 4)?',
                  options: ['1, 2, 3, 4', '1, 2, 3', '0, 1, 2, 3', '1, 2'],
                  answerIndex: 1,
                  explanation: 'range incluye el inicio y excluye el final.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el rango del 0 al 4: range(___)',
                  answer: '5',
                  explanation: 'range(5) genera 0, 1, 2, 3 y 4.',
                },
              ],
            },
            {
              title: 'while, break y continue',
              contentMarkdown: `## Repetir hasta que algo cambie

\`while\` repite mientras la condición sea verdadera. \`break\` sale del bucle, \`continue\` salta a la siguiente vuelta y el \`else\` del bucle se ejecuta si no hubo \`break\`.

\`\`\`python
vidas = 3
while vidas > 0:
    print("Vida", vidas)
    vidas -= 1
    if vidas == 1:
        break
else:
    print("Sin vidas")

for n in range(5):
    if n == 2:
        continue
    print(n)
\`\`\`

El \`else\` del bucle sorprende a muchos: no es un "si no se cumple", sino "si terminó sin break". Úsalo solo cuando aporte claridad.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué hace continue?',
                  options: ['Sale del bucle', 'Salta a la siguiente vuelta', 'Termina el programa', 'Reinicia el bucle'],
                  answerIndex: 1,
                  explanation: 'continue omite el resto del cuerpo y pasa a la siguiente iteración.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena el bucle que imprime del 1 al 3.',
                  pieces: [
                    'for i in range(1, 4):',
                    '    print(i)',
                  ],
                  explanation: 'La cabecera del for va seguida del cuerpo indentado.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: suma del 1 al 10',
            instructions: 'Usa un bucle for para sumar del 1 al 10 y muestra el total.',
            starterCode: `suma = 0
# Suma del 1 al 10.
`,
            solutionCode: `suma = 0
for i in range(1, 11):
    suma += i
print(suma)
`,
            expectedOutput: '55',
          },
        },
      ],
    },
    {
      key: 'py-funciones',
      levels: [
        {
          key: 'py-funciones-parametros',
          lessons: [
            {
              title: 'Definir funciones',
              contentMarkdown: `## Acciones con nombre

\`def\` crea una función. Los parámetros son valores que recibe y \`return\` devuelve un resultado. Sin \`return\`, la función devuelve \`None\`.

\`\`\`python
def doble(numero):
    return numero * 2

def saludar(nombre):
    print(f"Hola {nombre}")

print(doble(5))
saludar("Nova")
\`\`\`

Las funciones deben hacer una cosa y tener un nombre claro. Las variables creadas dentro solo existen en su ámbito local.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué devuelve una función sin return?',
                  options: ['0', 'False', 'None', 'Una cadena vacía'],
                  answerIndex: 2,
                  explanation: 'En Python, una función sin return devuelve None.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la palabra que crea una función: ___ sumar(a, b):',
                  answer: 'def',
                  explanation: 'def inicia la definición de una función.',
                },
              ],
            },
            {
              title: 'Argumentos flexibles',
              contentMarkdown: `## Posicionales, nombrados y variables

Puedes llamar con argumentos posicionales o por nombre. Los valores por defecto hacen opcionales algunos parámetros. \`*args\` recoge posicionales extra y \`**kwargs\` recoge nombrados extra.

\`\`\`python
def potencia(base, exponente=2):
    return base ** exponente

def sumar_todo(*numeros):
    return sum(numeros)

print(potencia(3))
print(potencia(exponente=3, base=2))
print(sumar_todo(1, 2, 3))
\`\`\`

Los parámetros con valor por defecto van después de los obligatorios. Evita usar listas o diccionarios como valor por defecto: se comparten entre llamadas.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué recoge **kwargs?',
                  options: ['Argumentos posicionales', 'Argumentos por nombre', 'Solo números', 'El retorno'],
                  answerIndex: 1,
                  explanation: '**kwargs recoge los argumentos nombrados en un diccionario.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el parámetro opcional: def potencia(base, exponente=___):',
                  answer: '2',
                  explanation: 'El valor por defecto del exponente es 2.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: el mayor de dos',
            instructions: 'Define mayor(a, b) que devuelva el mayor y muestra el resultado para 14 y 27.',
            starterCode: `def mayor(a, b):
    # Devuelve el mayor.
    return a

print(mayor(14, 27))
`,
            solutionCode: `def mayor(a, b):
    if a > b:
        return a
    return b

print(mayor(14, 27))
`,
            expectedOutput: '27',
          },
        },
        {
          key: 'py-scope',
          lessons: [
            {
              title: 'Ámbito, global y nonlocal',
              contentMarkdown: `## Dónde vive cada nombre

Una variable creada dentro de una función es local. Para modificar una global hace falta \`global\`; para modificar una variable de una función externa se usa \`nonlocal\`.

\`\`\`python
contador = 0

def incrementar():
    global contador
    contador += 1

def crear_contador():
    valor = 0
    def sumar():
        nonlocal valor
        valor += 1
        return valor
    return sumar
\`\`\`

Las globales dificultan las pruebas. Prefiere pasar valores como parámetros y devolver resultados. \`nonlocal\` es útil en closures, pero úsalo con cuidado.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué palabra permite modificar una variable global dentro de una función?',
                  options: ['nonlocal', 'global', 'public', 'outer'],
                  answerIndex: 1,
                  explanation: 'global declara que el nombre se refiere al ámbito del módulo.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la palabra para modificar la variable de la función externa: ___ valor',
                  answer: 'nonlocal',
                  explanation: 'nonlocal apunta al ámbito de la función que envuelve.',
                },
              ],
            },
            {
              title: 'Lambda y recursión',
              contentMarkdown: `## Funciones pequeñas y funciones que se llaman

Una \`lambda\` es una función anónima de una sola expresión. La recursión necesita un caso base y un paso que se acerque a él.

\`\`\`python
doble = lambda x: x * 2
print(doble(4))

def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))
\`\`\`

Las lambdas son útiles como argumento de \`sorted\` o \`map\`, no para lógica compleja. En recursión, comprueba siempre que el caso base sea alcanzable.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué es una lambda?',
                  options: ['Una función anónima de una expresión', 'Un bucle', 'Una clase', 'Un tipo de lista'],
                  answerIndex: 0,
                  explanation: 'lambda crea una función corta sin nombre.',
                },
                {
                  type: 'order_code',
                  question: 'Ordena el factorial recursivo.',
                  pieces: [
                    'def factorial(n):',
                    '    if n <= 1:',
                    '        return 1',
                    '    return n * factorial(n - 1)',
                  ],
                  explanation: 'Primero la cabecera, luego el caso base y después el paso recursivo.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: factorial recursivo',
            instructions: 'Define factorial(n) recursivo y muestra factorial(6).',
            starterCode: `def factorial(n):
    # Caso base y caso recursivo.
    return 1

print(factorial(6))
`,
            solutionCode: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(6))
`,
            expectedOutput: '720',
          },
        },
      ],
    },
    {
      key: 'py-colecciones',
      levels: [
        {
          key: 'py-listas',
          lessons: [
            {
              title: 'Listas, índices y slicing',
              contentMarkdown: `## Secuencias que cambian

Una lista guarda varios valores y puede crecer. Se indexa desde 0 y se corta con \`[inicio:fin:paso]\`. El final no se incluye.

\`\`\`python
heroes = ["Nova", "Lumen", "Zed"]
print(heroes[0])
print(heroes[-1])
print(heroes[1:])
heroes.append("Kai")
heroes.remove("Zed")
print(len(heroes))
\`\`\`

\`append\` añade al final, \`insert\` en una posición y \`pop\` extrae. Una tupla es como una lista inmutable: útil para datos que no deben cambiar.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué devuelve lista[-1]?',
                  options: ['El primer elemento', 'El último elemento', 'Un error', 'None'],
                  answerIndex: 1,
                  explanation: 'Los índices negativos cuentan desde el final.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que añade al final: heroes.___("Kai")',
                  answer: 'append',
                  explanation: 'append agrega un elemento al final de la lista.',
                },
              ],
            },
            {
              title: 'Comprehensions y tuplas',
              contentMarkdown: `## Crear colecciones en una expresión

Una **list comprehension** transforma o filtra una secuencia en una sola línea. Es más legible que un bucle cuando la operación es simple.

\`\`\`python
numeros = [1, 2, 3, 4, 5, 6]
cuadrados_pares = [n * n for n in numeros if n % 2 == 0]
print(cuadrados_pares)

punto = (3, 5)
x, y = punto
print(x + y)
\`\`\`

No abuses de las comprehensions anidadas: si necesitas tres niveles, probablemente un bucle sea más claro. Las tuplas se desempaquetan directamente en variables.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué diferencia principal tiene una tupla de una lista?',
                  options: ['Es inmutable', 'Solo guarda números', 'No tiene índices', 'Es más lenta'],
                  answerIndex: 0,
                  explanation: 'Las tuplas no se pueden modificar después de crearlas.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la comprehension de cuadrados: [n * n ___ n in numeros]',
                  answer: 'for',
                  explanation: 'La comprehension recorre la secuencia con for.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: suma de cuadrados pares',
            instructions: 'Con una comprehension, filtra los pares de [1,2,3,4,5,6], eleva al cuadrado y muestra la suma.',
            starterCode: `numeros = [1, 2, 3, 4, 5, 6]
# Filtra, transforma y suma.
`,
            solutionCode: `numeros = [1, 2, 3, 4, 5, 6]
suma = sum([n * n for n in numeros if n % 2 == 0])
print(suma)
`,
            expectedOutput: '56',
          },
        },
        {
          key: 'py-diccionarios',
          lessons: [
            {
              title: 'Diccionarios clave-valor',
              contentMarkdown: `## Buscar por nombre

Un diccionario asocia claves únicas con valores. \`get\` evita el error cuando la clave no existe; \`items\` permite recorrer pares.

\`\`\`python
monedas = {"Nova": 120, "Lumen": 80}
print(monedas["Nova"])
print(monedas.get("Zed", 0))

for nombre, cantidad in monedas.items():
    print(nombre, cantidad)

monedas["Zed"] = 50
\`\`\`

Acceder con \`monedas["Zed"]\` cuando no existe lanza \`KeyError\`. \`get(clave, defecto)\` devuelve el defecto en su lugar. \`setdefault\` crea la clave si falta.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método devuelve un valor por defecto si la clave no existe?',
                  options: ['get', 'find', 'index', 'fetch'],
                  answerIndex: 0,
                  explanation: 'dict.get(clave, defecto) evita el KeyError.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el recorrido de pares: for k, v in datos.___():',
                  answer: 'items',
                  explanation: 'items() devuelve pares clave-valor.',
                },
              ],
            },
            {
              title: 'Conjuntos y operaciones',
              contentMarkdown: `## Sin duplicados

Un \`set\` guarda valores únicos. Es ideal para eliminar duplicados y comparar grupos con unión, intersección y diferencia.

\`\`\`python
visitados = {"bosque", "cueva", "bosque"}
print(len(visitados))  # 2

a = {1, 2, 3}
b = {3, 4}
print(a | b)  # unión
print(a & b)  # intersección
print(a - b)  # diferencia
\`\`\`

Los conjuntos no mantienen un orden garantizado. Si necesitas orden, usa una lista o un diccionario. Para saber si un valor está, el set es muy rápido.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué operador calcula la intersección de dos sets?',
                  options: ['|', '&', '-', '^'],
                  answerIndex: 1,
                  explanation: '& devuelve los elementos comunes.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la unión de a y b: a ___ b',
                  answer: '|',
                  explanation: 'El operador | une los elementos de ambos conjuntos.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: inventario de pociones',
            instructions: 'Crea un diccionario con poción=3 y elixir=1 y muestra la cantidad de pociones.',
            starterCode: `inventario = {}
# Añade poción y elixir, muestra la poción.
`,
            solutionCode: `inventario = {"poción": 3, "elixir": 1}
print(inventario["poción"])
`,
            expectedOutput: '3',
          },
        },
      ],
    },
    {
      key: 'py-texto',
      levels: [
        {
          key: 'py-strings',
          lessons: [
            {
              title: 'Métodos de texto',
              contentMarkdown: `## Procesar cadenas

Los strings son inmutables: cada método devuelve uno nuevo. \`strip\`, \`lower\`, \`replace\`, \`split\` y \`join\` resuelven la mayoría de tareas.

\`\`\`python
frase = "  hola mundo  "
limpia = frase.strip()
print(limpia.upper())
print(limpia.replace("mundo", "Python"))
partes = limpia.split(" ")
print(partes[0])
print("-".join(partes))
\`\`\`

Para unir muchos textos en un bucle usa \`"".join(lista)\` en vez de \`+=\`: es más eficiente y expresa mejor la intención.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué devuelve "abc".upper()?',
                  options: ['"abc"', '"ABC"', '"Abc"', 'Error'],
                  answerIndex: 1,
                  explanation: 'upper() devuelve una copia en mayúsculas.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que separa por espacios: partes = frase.___(" ")',
                  answer: 'split',
                  explanation: 'split separa el texto y devuelve una lista.',
                },
              ],
            },
            {
              title: 'Formato avanzado y slicing',
              contentMarkdown: `## Cortar y alinear

El slicing funciona igual que en listas: \`texto[inicio:fin:paso]\`. Las f-strings aceptan formato para decimales, relleno y alineación.

\`\`\`python
nombre = "Nova"
print(nombre[::-1])
print(f"{nombre:>10}")
precio = 12.5
print(f"{precio:.2f}")
\`\`\`

\`[::-1]\` invierte el texto. \`:.2f\` muestra dos decimales. El formato es una herramienta de presentación: no cambia el valor original.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué produce "abc"[::-1]?',
                  options: ['"abc"', '"cba"', '"ab"', 'Error'],
                  answerIndex: 1,
                  explanation: 'El paso -1 recorre el texto al revés.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el formato de dos decimales: f"{precio:.___f}"',
                  answer: '2',
                  explanation: '.2f indica dos cifras decimales.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: invierte la palabra',
            instructions: 'Muestra la palabra codequest invertida usando slicing.',
            starterCode: `palabra = "codequest"
# Muestra la palabra invertida.
`,
            solutionCode: `palabra = "codequest"
print(palabra[::-1])
`,
            expectedOutput: 'tseuqedoc',
          },
        },
        {
          key: 'py-regex',
          lessons: [
            {
              title: 'Buscar patrones con re',
              contentMarkdown: `## Texto que sigue reglas

El módulo \`re\` busca patrones. \`search\` encuentra la primera coincidencia, \`findall\` todas y \`sub\` reemplaza. Usa **raw strings** (\`r"..."\`) para que las barras invertidas no se escapen.

\`\`\`python
import re

texto = "Nivel 3, reto 12"
numeros = re.findall(r"\\d+", texto)
print(numeros)
print(re.sub(r"\\d+", "#", texto))
\`\`\`

\`\\d\` significa dígito, \`+\` una o más veces. \`search\` devuelve un objeto \`Match\` o \`None\`; comprueba siempre antes de leer \`.group()\`.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué devuelve re.findall(r"\\d+", "a1b22")?',
                  options: ['["1", "22"]', '["a", "b"]', '["1"]', '22'],
                  answerIndex: 0,
                  explanation: 'findall devuelve todas las coincidencias como lista de strings.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el patrón de uno o más dígitos: r"\\d___"',
                  answer: '+',
                  explanation: '+ exige una o más repeticiones del dígito.',
                },
              ],
            },
            {
              title: 'Grupos y validación',
              contentMarkdown: `## Capturar partes del patrón

Los paréntesis crean **grupos**. \`group(1)\` devuelve lo capturado por el primer grupo. Los grupos permiten extraer datos de una fecha o un correo.

\`\`\`python
import re

fecha = "2026-12-01"
match = re.match(r"(\\d{4})-(\\d{2})-(\\d{2})", fecha)
if match:
    print(match.group(1))
    print(match.group(2))
\`\`\`

\`match\` solo busca al inicio; \`fullmatch\` exige que todo el texto coincida. Para validar de verdad, combina el patrón con comprobaciones de rango.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué crean los paréntesis en una expresión regular?',
                  options: ['Comentarios', 'Grupos de captura', 'Saltos de línea', 'Listas'],
                  answerIndex: 1,
                  explanation: 'Los paréntesis agrupan y capturan partes del texto.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que exige coincidencia total: re.___(patron, texto)',
                  answer: 'fullmatch',
                  explanation: 'fullmatch comprueba que todo el texto cumpla el patrón.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: extrae números',
            instructions: 'Usa re.findall para extraer los números de "Nivel 3, reto 12" y muestra su suma.',
            starterCode: `import re

texto = "Nivel 3, reto 12"
# Extrae los números y suma.
`,
            solutionCode: `import re

texto = "Nivel 3, reto 12"
numeros = [int(n) for n in re.findall(r"\\d+", texto)]
print(sum(numeros))
`,
            expectedOutput: '15',
          },
        },
      ],
    },
    {
      key: 'py-poo',
      levels: [
        {
          key: 'py-clases',
          lessons: [
            {
              title: 'Clases, __init__ y self',
              contentMarkdown: `## Moldes y objetos

Una clase define atributos y métodos. \`__init__\` es el constructor y \`self\` es la referencia al objeto actual. Debe ser el primer parámetro de los métodos de instancia.

\`\`\`python
class Heroe:
    def __init__(self, nombre, vida=100):
        self.nombre = nombre
        self.vida = vida

    def recibir_danio(self, cantidad):
        self.vida -= cantidad

nova = Heroe("Nova")
nova.recibir_danio(30)
print(nova.vida)
\`\`\`

Python no tiene \`private\` real; por convención, un guion bajo (\`_vida\`) indica que no debe tocarse desde fuera. Más adelante lo protegeremos con propiedades.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué representa self en un método?',
                  options: ['La clase', 'El objeto actual', 'El módulo', 'El constructor'],
                  answerIndex: 1,
                  explanation: 'self permite acceder a los atributos del objeto que recibe la llamada.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el constructor: def ___(self, nombre):',
                  answer: 'init',
                  explanation: '__init__ se ejecuta al crear una instancia.',
                },
              ],
            },
            {
              title: 'Properties y métodos especiales',
              contentMarkdown: `## Objetos que se comportan bien

\`@property\` convierte un método en un atributo de solo lectura. Los métodos dunder como \`__str__\`, \`__repr__\` y \`__eq__\` definen cómo se muestra y compara un objeto.

\`\`\`python
class Heroe:
    def __init__(self, nombre, nivel=1):
        self.nombre = nombre
        self._nivel = max(1, min(99, nivel))

    @property
    def nivel(self):
        return self._nivel

    def __str__(self):
        return f"{self.nombre} (nivel {self._nivel})"
\`\`\`

\`__str__\` es para mostrar al usuario; \`__repr__\` para depurar. Una property sin setter es de solo lectura.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué decorador convierte un método en atributo?',
                  options: ['@classmethod', '@property', '@staticmethod', '@dataclass'],
                  answerIndex: 1,
                  explanation: '@property permite leer el valor como un atributo.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que se usa al imprimir un objeto: def ___(self): return self.nombre',
                  answer: 'str',
                  explanation: '__str__ define la representación legible del objeto.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: clase Heroe',
            instructions: 'Crea Heroe con nombre y vida, constructor y método recibir_danio. Muestra la vida de Nova tras 25 de daño desde 100.',
            starterCode: `class Heroe:
    def __init__(self, nombre, vida=100):
        self.nombre = nombre
        self.vida = vida

    def recibir_danio(self, cantidad):
        # Resta el daño.
        pass

nova = Heroe("Nova")
nova.recibir_danio(25)
print(nova.vida)
`,
            solutionCode: `class Heroe:
    def __init__(self, nombre, vida=100):
        self.nombre = nombre
        self.vida = vida

    def recibir_danio(self, cantidad):
        self.vida -= cantidad

nova = Heroe("Nova")
nova.recibir_danio(25)
print(nova.vida)
`,
            expectedOutput: '75',
          },
        },
        {
          key: 'py-dunder',
          lessons: [
            {
              title: 'Properties con validación',
              contentMarkdown: `## Proteger el estado

Una property puede tener lógica de validación en su setter. Así el objeto nunca queda en un estado imposible, sin importar quién lo modifique.

\`\`\`python
class Heroe:
    def __init__(self):
        self._nivel = 1

    @property
    def nivel(self):
        return self._nivel

    @nivel.setter
    def nivel(self, valor):
        self._nivel = max(1, min(99, valor))
\`\`\`

El setter usa el mismo nombre de la property con \`.setter\`. El atributo real se guarda en \`_nivel\`. La validación queda centralizada en un solo lugar.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué decorador define el setter de una property llamada nivel?',
                  options: ['@nivel.setter', '@nivel.get', '@setter', '@property.set'],
                  answerIndex: 0,
                  explanation: '@nivel.setter registra el método que asigna el valor.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el límite superior: min(___, valor)',
                  answer: '99',
                  explanation: 'El nivel máximo permitido es 99.',
                },
              ],
            },
            {
              title: 'Comparar y representar',
              contentMarkdown: `## Dunder methods

Los métodos especiales permiten que tus objetos usen operadores y funciones integradas. \`__eq__\` define igualdad, \`__len__\` el tamaño y \`__str__\` la representación.

\`\`\`python
class Punto:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, otro):
        return self.x == otro.x and self.y == otro.y

    def __str__(self):
        return f"({self.x}, {self.y})"

print(Punto(1, 2) == Punto(1, 2))
\`\`\`

Si defines \`__eq__\`, considera definir también \`__hash__\` para usar el objeto en sets o diccionarios. \`dataclasses\` genera estos métodos automáticamente.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué método define la igualdad entre objetos?',
                  options: ['__str__', '__eq__', '__init__', '__len__'],
                  answerIndex: 1,
                  explanation: '__eq__ se usa con el operador ==.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el método que devuelve la representación legible: def ___(self): ...',
                  answer: 'str',
                  explanation: '__str__ es la representación pensada para mostrar.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: nivel con límites',
            instructions: 'Crea una property nivel que limite entre 1 y 99. Asigna 150 y muestra el nivel.',
            starterCode: `class Heroe:
    def __init__(self):
        self._nivel = 1

    @property
    def nivel(self):
        return self._nivel

    @nivel.setter
    def nivel(self, valor):
        # Limita entre 1 y 99.
        pass

nova = Heroe()
nova.nivel = 150
print(nova.nivel)
`,
            solutionCode: `class Heroe:
    def __init__(self):
        self._nivel = 1

    @property
    def nivel(self):
        return self._nivel

    @nivel.setter
    def nivel(self, valor):
        self._nivel = max(1, min(99, valor))

nova = Heroe()
nova.nivel = 150
print(nova.nivel)
`,
            expectedOutput: '99',
          },
        },
      ],
    },
    {
      key: 'py-herencia',
      levels: [
        {
          key: 'py-herencia-mro',
          lessons: [
            {
              title: 'Herencia y super',
              contentMarkdown: `## Reutilizar y especializar

Una clase hija hereda de una base y puede sobrescribir métodos. \`super()\` llama a la implementación de la clase padre, muy útil en \`__init__\`.

\`\`\`python
class Personaje:
    def __init__(self, nombre):
        self.nombre = nombre

    def saludo(self):
        return f"Hola, soy {self.nombre}"

class Mago(Personaje):
    def saludo(self):
        return f"Soy el mago {self.nombre}"
\`\`\`

La herencia modela "es un". Si la relación no es clara, prefiere composición: un objeto que contiene a otro. Python permite heredar de varias clases, pero úsalo con cuidado.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué función llama al método de la clase padre?',
                  options: ['parent()', 'super()', 'base()', 'self()'],
                  answerIndex: 1,
                  explanation: 'super() devuelve una referencia a la clase base.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la herencia de Mago: class Mago(___)',
                  answer: 'Personaje',
                  explanation: 'La clase base se indica entre paréntesis.',
                },
              ],
            },
            {
              title: 'MRO y composición',
              contentMarkdown: `## El orden de resolución

Cuando una clase hereda de varias, Python sigue el **MRO** (Method Resolution Order) para decidir qué método usar. Puedes consultarlo con \`Clase.__mro__\`.

\`\`\`python
class A:
    def hablar(self):
        return "A"

class B(A):
    def hablar(self):
        return "B"

class C(A):
    def hablar(self):
        return "C"

class D(B, C):
    pass

print(D().hablar())  # B
print([c.__name__ for c in D.__mro__])
\`\`\`

La composición evita jerarquías profundas: en vez de heredar, un objeto guarda otro y delega. Es más flexible cuando las piezas cambian por separado.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué significa MRO?',
                  options: ['Método de retorno de objetos', 'Orden de resolución de métodos', 'Módulo de recursos', 'Multi return option'],
                  answerIndex: 1,
                  explanation: 'MRO es el orden en que Python busca métodos en la jerarquía.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la consulta del MRO de una clase: D.___',
                  answer: 'mro__',
                  explanation: 'D.__mro__ muestra la tupla con el orden de resolución.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: animales que hablan',
            instructions: 'Crea Animal con hablar() que devuelva "..." y Perro que lo sobrescriba con "Guau". Muestra ambos sonidos.',
            starterCode: `class Animal:
    def hablar(self):
        return "..."

class Perro(Animal):
    def hablar(self):
        # Devuelve Guau.
        return "..."

for animal in [Animal(), Perro()]:
    print(animal.hablar())
`,
            solutionCode: `class Animal:
    def hablar(self):
        return "..."

class Perro(Animal):
    def hablar(self):
        return "Guau"

for animal in [Animal(), Perro()]:
    print(animal.hablar())
`,
            expectedOutput: '...\nGuau',
          },
        },
        {
          key: 'py-protocols',
          lessons: [
            {
              title: 'Clases abstractas y Protocol',
              contentMarkdown: `## Contratos sin herencia obligatoria

\`ABC\` permite declarar métodos abstractos que las hijas deben implementar. \`Protocol\` describe una interfaz estructural: cualquier clase con los métodos correctos la cumple, sin heredar.

\`\`\`python
from abc import ABC, abstractmethod

class Forma(ABC):
    @abstractmethod
    def area(self):
        pass

class Cuadrado(Forma):
    def __init__(self, lado):
        self.lado = lado

    def area(self):
        return self.lado ** 2
\`\`\`

No puedes instanciar una clase abstracta con métodos pendientes. Los protocols son útiles para tipado y para aceptar implementaciones de terceros sin acoplarlas a tu jerarquía.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué impide instanciar una clase abstracta?',
                  options: ['Tener métodos abstractos sin implementar', 'Tener __init__', 'Heredar de object', 'Usar self'],
                  answerIndex: 0,
                  explanation: 'Los métodos abstractos deben implementarse en una subclase concreta.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa el decorador de un método abstracto: @___',
                  answer: 'abstractmethod',
                  explanation: '@abstractmethod marca el método como obligatorio.',
                },
              ],
            },
            {
              title: 'Composición sobre herencia',
              contentMarkdown: `## Combinar piezas pequeñas

La composición guarda objetos y delega comportamiento. Evita jerarquías rígidas y permite cambiar una pieza sin tocar la otra.

\`\`\`python
class Espada:
    def atacar(self):
        return 10

class Heroe:
    def __init__(self, arma):
        self.arma = arma

    def atacar(self):
        return self.arma.atacar() + 5

heroe = Heroe(Espada())
print(heroe.atacar())
\`\`\`

El héroe no hereda de Espada: la contiene. Mañana puede recibir un arco con el mismo método \`atacar\` y funcionará igual. Eso es bajo acoplamiento.`,
              challenges: [
                {
                  type: 'multiple_choice',
                  question: '¿Qué técnica guarda un objeto dentro de otro?',
                  options: ['Herencia múltiple', 'Composición', 'Recursión', 'Polimorfismo'],
                  answerIndex: 1,
                  explanation: 'La composición contiene y delega en otro objeto.',
                },
                {
                  type: 'code_fill',
                  question: 'Completa la delegación: return self.arma.___() + 5',
                  answer: 'atacar',
                  explanation: 'El héroe delega el ataque en su arma.',
                },
              ],
            },
          ],
          lab: {
            title: 'Laboratorio: área con contrato',
            instructions: 'Crea una clase abstracta Forma con area() y Cuadrado que la implemente. Muestra el área de un cuadrado de lado 6.',
            starterCode: `from abc import ABC, abstractmethod

class Forma(ABC):
    @abstractmethod
    def area(self):
        pass

class Cuadrado(Forma):
    def __init__(self, lado):
        self.lado = lado

    def area(self):
        # Calcula el área.
        return 0

print(Cuadrado(6).area())
`,
            solutionCode: `from abc import ABC, abstractmethod

class Forma(ABC):
    @abstractmethod
    def area(self):
        pass

class Cuadrado(Forma):
    def __init__(self, lado):
        self.lado = lado

    def area(self):
        return self.lado ** 2

print(Cuadrado(6).area())
`,
            expectedOutput: '36',
          },
        },
      ],
    },
  ],
};
