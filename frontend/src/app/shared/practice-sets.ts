export interface PracticeItem {
  id: string;
  label: string;
  categoryId: string;
}

export interface PracticeCategory {
  id: string;
  label: string;
  icon: string;
}

export interface PracticeSet {
  id: string;
  title: string;
  instructions: string;
  categories: PracticeCategory[];
  items: PracticeItem[];
}

// Cada set se muestra en el nivel cuyo id coincide con su clave. Regla de oro:
// un set solo puede usar conceptos que el jugador ya ha visto en ese nivel o
// en los anteriores. Si un nivel enseña bucles, no pidas listas ni métodos.
export const PRACTICE_SETS: Record<number, PracticeSet> = {
  1: {
    id: 'cajas-magicas',
    title: 'Cajas mágicas',
    instructions:
      'Arrastra cada valor a la caja de su tipo. En móvil: toca una pieza y luego la caja. Si fallas, la pieza tiembla.',
    categories: [
      { id: 'int', label: 'int · enteros', icon: '🔢' },
      { id: 'string', label: 'string · texto', icon: '💬' },
      { id: 'bool', label: 'bool · true/false', icon: '🔘' },
      { id: 'double', label: 'double · decimales', icon: '🎯' },
    ],
    items: [
      { id: 'v1', label: '25', categoryId: 'int' },
      { id: 'v2', label: '-7', categoryId: 'int' },
      { id: 'v3', label: '"Luna"', categoryId: 'string' },
      { id: 'v4', label: '"Hola mundo"', categoryId: 'string' },
      { id: 'v5', label: 'true', categoryId: 'bool' },
      { id: 'v6', label: 'false', categoryId: 'bool' },
      { id: 'v7', label: '3.14', categoryId: 'double' },
      { id: 'v8', label: '99.9', categoryId: 'double' },
    ],
  },
  2: {
    id: 'forja-numeros',
    title: 'La forja de números y texto',
    instructions:
      'Separa lo que ya sabes usar: números, texto, la consola y las operaciones. Arrastra o toca la pieza y luego su caja.',
    categories: [
      { id: 'numero', label: 'Número', icon: '🔢' },
      { id: 'texto', label: 'Texto', icon: '💬' },
      { id: 'consola', label: 'Consola', icon: '🖥️' },
      { id: 'operacion', label: 'Operación', icon: '➕' },
    ],
    items: [
      { id: 'n1', label: 'int a = 7;', categoryId: 'numero' },
      { id: 'n2', label: 'double precio = 12.5;', categoryId: 'numero' },
      { id: 'n3', label: '"Nova"', categoryId: 'texto' },
      { id: 'n4', label: '"Héroe: " + nombre', categoryId: 'texto' },
      { id: 'n5', label: 'Console.WriteLine(...)', categoryId: 'consola' },
      { id: 'n6', label: 'Console.ReadLine()', categoryId: 'consola' },
      { id: 'n7', label: '7 / 2', categoryId: 'operacion' },
      { id: 'n8', label: '7 % 2', categoryId: 'operacion' },
      { id: 'n9', label: '(2 + 3) * 4', categoryId: 'operacion' },
    ],
  },
  3: {
    id: 'cruce-caminos',
    title: 'El cruce de caminos',
    instructions:
      'Clasifica las piezas de las decisiones: condiciones, operadores lógicos, switch y el operador ternario.',
    categories: [
      { id: 'condicion', label: 'Condición · if/else', icon: '🔀' },
      { id: 'logico', label: 'Lógico · && || !', icon: '🧠' },
      { id: 'switch', label: 'Switch · casos', icon: '🎛️' },
      { id: 'ternario', label: 'Ternario · ? :', icon: '⚖️' },
    ],
    items: [
      { id: 'd1', label: 'if (energia >= 80)', categoryId: 'condicion' },
      { id: 'd2', label: 'else if (energia >= 30)', categoryId: 'condicion' },
      { id: 'd3', label: 'else', categoryId: 'condicion' },
      { id: 'd4', label: '&&', categoryId: 'logico' },
      { id: 'd5', label: '||', categoryId: 'logico' },
      { id: 'd6', label: '!vivo', categoryId: 'logico' },
      { id: 'd7', label: 'switch (dia)', categoryId: 'switch' },
      { id: 'd8', label: 'case 1:', categoryId: 'switch' },
      { id: 'd9', label: 'default:', categoryId: 'switch' },
      { id: 'd10', label: 'dia == 3 ? "mitad" : "otro"', categoryId: 'ternario' },
    ],
  },
  4: {
    id: 'taller-bucles',
    title: 'El taller de bucles',
    instructions:
      'Clasifica cada pieza con lo que ya aprendiste: datos, condiciones, bucles y saltos. Arrastra o toca la pieza y luego su caja.',
    categories: [
      { id: 'variable', label: 'Variable · un dato', icon: '🏷️' },
      { id: 'condicion', label: 'Condición · decidir', icon: '🔀' },
      { id: 'bucle', label: 'Bucle · repetir', icon: '🔁' },
      { id: 'salto', label: 'Salto · break/continue', icon: '⏭️' },
    ],
    items: [
      { id: 'e1', label: 'int vidas = 3;', categoryId: 'variable' },
      { id: 'e2', label: 'string nombre = "Luna";', categoryId: 'variable' },
      { id: 'e3', label: 'if (vidas > 0)', categoryId: 'condicion' },
      { id: 'e4', label: 'else', categoryId: 'condicion' },
      { id: 'e5', label: 'for (int i = 0; i < 3; i++)', categoryId: 'bucle' },
      { id: 'e6', label: 'while (vidas > 0)', categoryId: 'bucle' },
      { id: 'e7', label: 'do { ... } while (vidas > 0)', categoryId: 'bucle' },
      { id: 'e8', label: 'break;', categoryId: 'salto' },
      { id: 'e9', label: 'continue;', categoryId: 'salto' },
    ],
  },
  5: {
    id: 'taller-metodos',
    title: 'El taller de métodos',
    instructions:
      'Separa firmas, parámetros, retornos y llamadas. Todo salió de los métodos que ya escribiste.',
    categories: [
      { id: 'firma', label: 'Firma · el método', icon: '⚡' },
      { id: 'parametro', label: 'Parámetro · entrada', icon: '📥' },
      { id: 'retorno', label: 'Return · salida', icon: '📤' },
      { id: 'llamada', label: 'Llamada · usar', icon: '📣' },
    ],
    items: [
      { id: 'm1', label: 'static int Doble(int numero)', categoryId: 'firma' },
      { id: 'm2', label: 'static void Saludar(string nombre)', categoryId: 'firma' },
      { id: 'm3', label: 'int numero', categoryId: 'parametro' },
      { id: 'm4', label: 'string nombre', categoryId: 'parametro' },
      { id: 'm5', label: 'int exponente = 2', categoryId: 'parametro' },
      { id: 'm6', label: 'return numero * 2;', categoryId: 'retorno' },
      { id: 'm7', label: 'return;', categoryId: 'retorno' },
      { id: 'm8', label: 'Doble(5)', categoryId: 'llamada' },
      { id: 'm9', label: 'Saludar("Nova")', categoryId: 'llamada' },
      { id: 'm10', label: 'Potencia(exponente: 3, base: 2)', categoryId: 'llamada' },
    ],
  },
  6: {
    id: 'sobrecarga-recursion',
    title: 'Sobrecarga y espejos',
    instructions:
      'Clasifica las herramientas avanzadas: sobrecarga, ref/out y recursión. Fíjate en el caso base.',
    categories: [
      { id: 'sobrecarga', label: 'Sobrecarga · mismo nombre', icon: '🧬' },
      { id: 'ref', label: 'ref · modificar', icon: '🔗' },
      { id: 'out', label: 'out · devolver extra', icon: '📤' },
      { id: 'recursion', label: 'Recursión · caso base', icon: '🪞' },
    ],
    items: [
      { id: 's1', label: 'Sumar(int a, int b)', categoryId: 'sobrecarga' },
      { id: 's2', label: 'Sumar(double a, double b)', categoryId: 'sobrecarga' },
      { id: 's3', label: 'Duplicar(ref int valor)', categoryId: 'ref' },
      { id: 's4', label: 'ref int valor', categoryId: 'ref' },
      { id: 's5', label: 'TryParse(texto, out int numero)', categoryId: 'out' },
      { id: 's6', label: 'out int numero', categoryId: 'out' },
      { id: 's7', label: 'if (n <= 1) return 1;', categoryId: 'recursion' },
      { id: 's8', label: 'return n * Factorial(n - 1);', categoryId: 'recursion' },
      { id: 's9', label: 'Factorial(5)', categoryId: 'recursion' },
    ],
  },
  7: {
    id: 'mochilas-arrays',
    title: 'Mochilas y arrays',
    instructions:
      'Ordena las piezas de las colecciones: arrays fijos, listas que crecen, índices y recorridos.',
    categories: [
      { id: 'array', label: 'Array · tamaño fijo', icon: '🗃️' },
      { id: 'lista', label: 'List · crece', icon: '🎒' },
      { id: 'indice', label: 'Índice · posición', icon: '🔢' },
      { id: 'recorrido', label: 'Recorrido · recorrer', icon: '🔁' },
    ],
    items: [
      { id: 'a1', label: 'int[] vidas = { 3, 5, 2 };', categoryId: 'array' },
      { id: 'a2', label: 'vidas.Length', categoryId: 'array' },
      { id: 'a3', label: 'List<string> heroes = new List<string>();', categoryId: 'lista' },
      { id: 'a4', label: 'heroes.Add("Nova")', categoryId: 'lista' },
      { id: 'a5', label: 'heroes.Remove("Lumen")', categoryId: 'lista' },
      { id: 'a6', label: 'heroes.Count', categoryId: 'lista' },
      { id: 'a7', label: 'vidas[0]', categoryId: 'indice' },
      { id: 'a8', label: 'heroes[1]', categoryId: 'indice' },
      { id: 'a9', label: 'for (int i = 0; i < vidas.Length; i++)', categoryId: 'recorrido' },
      { id: 'a10', label: 'foreach (string heroe in heroes)', categoryId: 'recorrido' },
    ],
  },
  8: {
    id: 'mapas-reino',
    title: 'Los mapas del reino',
    instructions:
      'Clasifica diccionarios, conjuntos, claves y valores. Recuerda: el diccionario busca por nombre, no por posición.',
    categories: [
      { id: 'diccionario', label: 'Dictionary · clave-valor', icon: '🗺️' },
      { id: 'hashset', label: 'HashSet · sin duplicados', icon: '🧿' },
      { id: 'clave', label: 'Clave · nombre', icon: '🔑' },
      { id: 'valor', label: 'Valor · dato', icon: '💎' },
    ],
    items: [
      { id: 'r1', label: 'Dictionary<string, int> monedas', categoryId: 'diccionario' },
      { id: 'r2', label: 'monedas["Nova"] = 120', categoryId: 'diccionario' },
      { id: 'r3', label: 'monedas.TryGetValue("Nova", out valor)', categoryId: 'diccionario' },
      { id: 'r4', label: 'HashSet<string> visitados', categoryId: 'hashset' },
      { id: 'r5', label: 'visitados.Add("bosque")', categoryId: 'hashset' },
      { id: 'r6', label: 'visitados.Contains("cueva")', categoryId: 'hashset' },
      { id: 'r7', label: '"Nova"', categoryId: 'clave' },
      { id: 'r8', label: '120', categoryId: 'valor' },
    ],
  },
  9: {
    id: 'taller-texto',
    title: 'El taller del texto',
    instructions:
      'Separa las herramientas del texto: longitud, búsqueda, transformación y StringBuilder.',
    categories: [
      { id: 'texto', label: 'Texto · string', icon: '💬' },
      { id: 'busca', label: 'Buscar · IndexOf', icon: '🔍' },
      { id: 'transforma', label: 'Transformar · texto', icon: '✨' },
      { id: 'builder', label: 'StringBuilder · búfer', icon: '🧱' },
    ],
    items: [
      { id: 't1', label: 'frase.Length', categoryId: 'texto' },
      { id: 't2', label: 'frase[0]', categoryId: 'texto' },
      { id: 't3', label: 'frase.IndexOf("mundo")', categoryId: 'busca' },
      { id: 't4', label: 'frase.Contains("hola")', categoryId: 'busca' },
      { id: 't5', label: 'frase.Trim()', categoryId: 'transforma' },
      { id: 't6', label: 'frase.ToUpper()', categoryId: 'transforma' },
      { id: 't7', label: 'frase.Replace("mundo", "Python")', categoryId: 'transforma' },
      { id: 't8', label: 'frase.Split(\' \')', categoryId: 'transforma' },
      { id: 't9', label: 'new StringBuilder()', categoryId: 'builder' },
      { id: 't10', label: 'sb.Append("Hola")', categoryId: 'builder' },
      { id: 't11', label: 'sb.ToString()', categoryId: 'builder' },
    ],
  },
  10: {
    id: 'reloj-heroe',
    title: 'El reloj del héroe',
    instructions:
      'Clasifica fechas, duraciones, formatos y cultura. Todo lo que ya usaste para medir el tiempo.',
    categories: [
      { id: 'fecha', label: 'DateTime · instante', icon: '📅' },
      { id: 'duracion', label: 'TimeSpan · duración', icon: '⏳' },
      { id: 'formato', label: 'Formato · ToString', icon: '🎨' },
      { id: 'cultura', label: 'Cultura · región', icon: '🌍' },
    ],
    items: [
      { id: 'f1', label: 'new DateTime(2026, 12, 1)', categoryId: 'fecha' },
      { id: 'f2', label: 'fin.DayOfWeek', categoryId: 'fecha' },
      { id: 'f3', label: 'fin - inicio', categoryId: 'duracion' },
      { id: 'f4', label: 'diferencia.Days', categoryId: 'duracion' },
      { id: 'f5', label: 'hoy.ToString("yyyy-MM-dd")', categoryId: 'formato' },
      { id: 'f6', label: 'hoy.ToString("dd/MM/yyyy")', categoryId: 'formato' },
      { id: 'f7', label: 'CultureInfo.InvariantCulture', categoryId: 'cultura' },
      { id: 'f8', label: 'precio.ToString("C", cultura)', categoryId: 'cultura' },
    ],
  },
  11: {
    id: 'fabrica-criaturas',
    title: 'La fábrica de criaturas',
    instructions:
      'Separa el molde, la criatura, sus campos y su constructor. Todo lo que ya viste al crear objetos.',
    categories: [
      { id: 'clase', label: 'Clase · el molde', icon: '🏗️' },
      { id: 'objeto', label: 'Objeto · la criatura', icon: '🐉' },
      { id: 'campo', label: 'Campo · un dato', icon: '🏷️' },
      { id: 'constructor', label: 'Constructor · nacer', icon: '🥚' },
    ],
    items: [
      { id: 'c1', label: 'class Dragon', categoryId: 'clase' },
      { id: 'c2', label: 'public string Nombre;', categoryId: 'campo' },
      { id: 'c3', label: 'public int Vida;', categoryId: 'campo' },
      { id: 'c4', label: 'public Dragon(string nombre, int vida)', categoryId: 'constructor' },
      { id: 'c5', label: 'new Dragon("Chispa", 100)', categoryId: 'objeto' },
      { id: 'c6', label: 'new Dragon("Lumen", 80)', categoryId: 'objeto' },
    ],
  },
  17: {
    id: 'linq-y-genericos',
    title: 'El taller de LINQ',
    instructions:
      'Separa las herramientas: filtros, transformaciones, tipos genéricos y colecciones.',
    categories: [
      { id: 'filtro', label: 'Filtro · Where', icon: '🔍' },
      { id: 'transforma', label: 'Transforma · Select', icon: '✨' },
      { id: 'generico', label: 'Genérico · <T>', icon: '🧩' },
      { id: 'coleccion', label: 'Colección · List', icon: '📚' },
    ],
    items: [
      { id: 'l1', label: 'Where(n => n > 2)', categoryId: 'filtro' },
      { id: 'l2', label: 'Select(n => n * 2)', categoryId: 'transforma' },
      { id: 'l3', label: 'ToList()', categoryId: 'transforma' },
      { id: 'l4', label: 'List<int>', categoryId: 'generico' },
      { id: 'l5', label: 'T Primero<T>()', categoryId: 'generico' },
      { id: 'l6', label: 'new List<string>()', categoryId: 'coleccion' },
      { id: 'l7', label: 'Count()', categoryId: 'coleccion' },
    ],
  },
  27: {
    id: 'castillo-hexagonal',
    title: 'El castillo hexagonal',
    instructions:
      'Coloca cada pieza en su habitación del castillo: el dominio vive dentro, los puertos son contratos y los adaptadores conectan con el exterior.',
    categories: [
      { id: 'dominio', label: 'Dominio · el núcleo', icon: '🏰' },
      { id: 'puerto', label: 'Puerto · el contrato', icon: '🔌' },
      { id: 'adaptador', label: 'Adaptador · el conector', icon: '🔧' },
    ],
    items: [
      { id: 'h1', label: 'Heroe', categoryId: 'dominio' },
      { id: 'h2', label: 'CrearHeroe', categoryId: 'dominio' },
      { id: 'h3', label: 'IGuardarHeroe', categoryId: 'puerto' },
      { id: 'h4', label: 'interface IGuardarHeroe', categoryId: 'puerto' },
      { id: 'h5', label: 'GuardarHeroeEnMemoria', categoryId: 'adaptador' },
      { id: 'h6', label: 'MySqlHeroeRepository', categoryId: 'adaptador' },
    ],
  },
  31: {
    id: 'cajas-python',
    title: 'Cajas de la serpiente',
    instructions:
      'Arrastra cada valor a su tipo de Python. En móvil puedes tocar la pieza y luego la caja.',
    categories: [
      { id: 'int', label: 'int · enteros', icon: '🔢' },
      { id: 'str', label: 'str · texto', icon: '💬' },
      { id: 'bool', label: 'bool · True/False', icon: '🔘' },
      { id: 'float', label: 'float · decimales', icon: '🎯' },
    ],
    items: [
      { id: 'p1', label: '25', categoryId: 'int' },
      { id: 'p2', label: '-7', categoryId: 'int' },
      { id: 'p3', label: '"Luna"', categoryId: 'str' },
      { id: 'p4', label: '"Hola"', categoryId: 'str' },
      { id: 'p5', label: 'True', categoryId: 'bool' },
      { id: 'p6', label: 'False', categoryId: 'bool' },
      { id: 'p7', label: '3.14', categoryId: 'float' },
      { id: 'p8', label: '9.99', categoryId: 'float' },
    ],
  },
  32: {
    id: 'calculadora-serpiente',
    title: 'La calculadora de la serpiente',
    instructions:
      'Clasifica números, texto, consola y operaciones de Python. Solo con lo que ya practicaste.',
    categories: [
      { id: 'numero', label: 'Número', icon: '🔢' },
      { id: 'texto', label: 'Texto', icon: '💬' },
      { id: 'consola', label: 'print / input', icon: '🖥️' },
      { id: 'operacion', label: 'Operación', icon: '➕' },
    ],
    items: [
      { id: 'q1', label: 'vida = 100', categoryId: 'numero' },
      { id: 'q2', label: 'precio = 19.99', categoryId: 'numero' },
      { id: 'q3', label: 'nombre = "Nova"', categoryId: 'texto' },
      { id: 'q4', label: 'print("Hola")', categoryId: 'consola' },
      { id: 'q5', label: 'print("Hola", nombre)', categoryId: 'consola' },
      { id: 'q6', label: 'input("Nombre: ")', categoryId: 'consola' },
      { id: 'q7', label: '7 // 2', categoryId: 'operacion' },
      { id: 'q8', label: '2 ** 5', categoryId: 'operacion' },
      { id: 'q9', label: '7 % 2', categoryId: 'operacion' },
    ],
  },
  33: {
    id: 'encrucijada-python',
    title: 'La encrucijada pitónica',
    instructions:
      'Clasifica las decisiones de Python: if, elif/else, operadores lógicos y match/case.',
    categories: [
      { id: 'if', label: 'if · primera rama', icon: '🔀' },
      { id: 'else', label: 'elif / else', icon: '🪜' },
      { id: 'logico', label: 'Lógico · and or not', icon: '🧠' },
      { id: 'match', label: 'match / case', icon: '🎛️' },
    ],
    items: [
      { id: 'w1', label: 'if energia >= 80:', categoryId: 'if' },
      { id: 'w2', label: 'if opcion:', categoryId: 'if' },
      { id: 'w3', label: 'elif energia >= 30:', categoryId: 'else' },
      { id: 'w4', label: 'else:', categoryId: 'else' },
      { id: 'w5', label: 'and', categoryId: 'logico' },
      { id: 'w6', label: 'or', categoryId: 'logico' },
      { id: 'w7', label: 'not vivo', categoryId: 'logico' },
      { id: 'w8', label: 'match opcion:', categoryId: 'match' },
      { id: 'w9', label: 'case "atacar":', categoryId: 'match' },
      { id: 'w10', label: 'case _:', categoryId: 'match' },
    ],
  },
  34: {
    id: 'vueltas-serpiente',
    title: 'Vueltas de serpiente',
    instructions:
      'Separa for, while, range y los saltos break/continue. Fíjate en el final que no se incluye.',
    categories: [
      { id: 'for', label: 'for · recorrer', icon: '🔁' },
      { id: 'while', label: 'while · repetir', icon: '♾️' },
      { id: 'range', label: 'range · números', icon: '🔢' },
      { id: 'salto', label: 'break / continue', icon: '⏭️' },
    ],
    items: [
      { id: 'y1', label: 'for i in range(4):', categoryId: 'for' },
      { id: 'y2', label: 'for letra in "Nova":', categoryId: 'for' },
      { id: 'y3', label: 'for i, letra in enumerate("Nova"):', categoryId: 'for' },
      { id: 'y4', label: 'while vidas > 0:', categoryId: 'while' },
      { id: 'y5', label: 'range(4)', categoryId: 'range' },
      { id: 'y6', label: 'range(1, 4)', categoryId: 'range' },
      { id: 'y7', label: 'range(10, 0, -2)', categoryId: 'range' },
      { id: 'y8', label: 'break', categoryId: 'salto' },
      { id: 'y9', label: 'continue', categoryId: 'salto' },
    ],
  },
  35: {
    id: 'fabrica-funciones',
    title: 'La fábrica de funciones',
    instructions:
      'Clasifica definiciones, parámetros, returns y llamadas. Recuerda: sin return, la función devuelve None.',
    categories: [
      { id: 'def', label: 'def · la función', icon: '⚡' },
      { id: 'parametro', label: 'Parámetro · entrada', icon: '📥' },
      { id: 'retorno', label: 'return · salida', icon: '📤' },
      { id: 'llamada', label: 'Llamada · usar', icon: '📣' },
    ],
    items: [
      { id: 'u1', label: 'def doble(numero):', categoryId: 'def' },
      { id: 'u2', label: 'def saludar(nombre):', categoryId: 'def' },
      { id: 'u3', label: 'exponente=2', categoryId: 'parametro' },
      { id: 'u4', label: '*numeros', categoryId: 'parametro' },
      { id: 'u5', label: '**opciones', categoryId: 'parametro' },
      { id: 'u6', label: 'return numero * 2', categoryId: 'retorno' },
      { id: 'u7', label: 'return', categoryId: 'retorno' },
      { id: 'u8', label: 'doble(5)', categoryId: 'llamada' },
      { id: 'u9', label: 'saludar("Nova")', categoryId: 'llamada' },
      { id: 'u10', label: 'potencia(exponente=3, base=2)', categoryId: 'llamada' },
    ],
  },
  36: {
    id: 'scope-lambda',
    title: 'Scope y espejos',
    instructions:
      'Separa ámbitos, lambdas y recursión. Toda recursión necesita un caso base que la detenga.',
    categories: [
      { id: 'scope', label: 'Scope · global/nonlocal', icon: '🌐' },
      { id: 'lambda', label: 'Lambda · anónima', icon: '🧪' },
      { id: 'recursion', label: 'Recursión · llamarse', icon: '🪞' },
      { id: 'base', label: 'Caso base · parar', icon: '🛑' },
    ],
    items: [
      { id: 'k1', label: 'global contador', categoryId: 'scope' },
      { id: 'k2', label: 'nonlocal valor', categoryId: 'scope' },
      { id: 'k3', label: 'lambda x: x * 2', categoryId: 'lambda' },
      { id: 'k4', label: 'map(lambda x: x * 2, numeros)', categoryId: 'lambda' },
      { id: 'k5', label: 'def factorial(n):', categoryId: 'recursion' },
      { id: 'k6', label: 'return n * factorial(n - 1)', categoryId: 'recursion' },
      { id: 'k7', label: 'factorial(5)', categoryId: 'recursion' },
      { id: 'k8', label: 'if n <= 1: return 1', categoryId: 'base' },
    ],
  },
  37: {
    id: 'listas-python',
    title: 'El cofre de listas',
    instructions:
      'Clasifica listas, índices y slicing, comprehensions y tuplas. Todo lo que acabas de ver en este nivel.',
    categories: [
      { id: 'lista', label: 'Lista · colección', icon: '📦' },
      { id: 'indice', label: 'Índice / slicing', icon: '🔢' },
      { id: 'comprehension', label: 'Comprehension · filtrar', icon: '✨' },
      { id: 'tupla', label: 'Tupla · fija', icon: '🔒' },
    ],
    items: [
      { id: 'b1', label: 'inventario = ["espada", "escudo"]', categoryId: 'lista' },
      { id: 'b2', label: 'inventario.append("poción")', categoryId: 'lista' },
      { id: 'b3', label: 'len(inventario)', categoryId: 'lista' },
      { id: 'b4', label: 'inventario[0]', categoryId: 'indice' },
      { id: 'b5', label: 'inventario[-1]', categoryId: 'indice' },
      { id: 'b6', label: 'inventario[1:3]', categoryId: 'indice' },
      { id: 'b7', label: '[x * 2 for x in numeros]', categoryId: 'comprehension' },
      { id: 'b8', label: '[n for n in numeros if n > 3]', categoryId: 'comprehension' },
      { id: 'b9', label: 'punto = (3, 5)', categoryId: 'tupla' },
      { id: 'b10', label: 'x, y = punto', categoryId: 'tupla' },
    ],
  },
  38: {
    id: 'mapas-python',
    title: 'Los mapas de la serpiente',
    instructions:
      'Clasifica diccionarios, conjuntos y recorridos. get evita el KeyError cuando la clave no existe.',
    categories: [
      { id: 'dict', label: 'dict · clave-valor', icon: '🗺️' },
      { id: 'set', label: 'set · sin duplicados', icon: '🧿' },
      { id: 'recorrido', label: 'Recorrido · items', icon: '🔁' },
      { id: 'operacion', label: 'Operación de conjunto', icon: '➕' },
    ],
    items: [
      { id: 'z1', label: 'monedas = {"Nova": 120}', categoryId: 'dict' },
      { id: 'z2', label: 'monedas["Nova"]', categoryId: 'dict' },
      { id: 'z3', label: 'monedas.get("Zed", 0)', categoryId: 'dict' },
      { id: 'z4', label: 'visitados = {"bosque", "cueva"}', categoryId: 'set' },
      { id: 'z5', label: 'visitados.add("desierto")', categoryId: 'set' },
      { id: 'z6', label: 'monedas.items()', categoryId: 'recorrido' },
      { id: 'z7', label: 'for nombre, cantidad in monedas.items():', categoryId: 'recorrido' },
      { id: 'z8', label: 'a | b', categoryId: 'operacion' },
      { id: 'z9', label: 'a & b', categoryId: 'operacion' },
    ],
  },
  39: {
    id: 'arte-texto',
    title: 'El arte del texto',
    instructions:
      'Separa texto, búsquedas, transformaciones y formato. Los strings son inmutables: cada método devuelve uno nuevo.',
    categories: [
      { id: 'texto', label: 'Texto · string', icon: '💬' },
      { id: 'busca', label: 'Buscar · in / find', icon: '🔍' },
      { id: 'transforma', label: 'Transformar · métodos', icon: '✨' },
      { id: 'formato', label: 'Formato · f-strings', icon: '🎨' },
    ],
    items: [
      { id: 'x1', label: 'frase[0]', categoryId: 'texto' },
      { id: 'x2', label: 'frase[::-1]', categoryId: 'texto' },
      { id: 'x3', label: '"mundo" in frase', categoryId: 'busca' },
      { id: 'x4', label: 'frase.find("mundo")', categoryId: 'busca' },
      { id: 'x5', label: 'frase.strip()', categoryId: 'transforma' },
      { id: 'x6', label: 'frase.upper()', categoryId: 'transforma' },
      { id: 'x7', label: 'frase.replace("mundo", "Python")', categoryId: 'transforma' },
      { id: 'x8', label: 'frase.split(" ")', categoryId: 'transforma' },
      { id: 'x9', label: 'f"{nombre:>10}"', categoryId: 'formato' },
      { id: 'x10', label: 'f"{precio:.2f}"', categoryId: 'formato' },
      { id: 'x11', label: '"-".join(partes)', categoryId: 'formato' },
    ],
  },
  40: {
    id: 'cazador-patrones',
    title: 'El cazador de patrones',
    instructions:
      'Clasifica patrones, búsquedas, grupos y reemplazos de re. Usa raw strings: r"..."',
    categories: [
      { id: 'patron', label: 'Patrón · raw string', icon: '🧩' },
      { id: 'busca', label: 'Buscar · search/match', icon: '🔍' },
      { id: 'grupo', label: 'Grupo · captura', icon: '🎯' },
      { id: 'reemplazo', label: 'Reemplazo · sub', icon: '🔁' },
    ],
    items: [
      { id: 'g1', label: 'import re', categoryId: 'patron' },
      { id: 'g2', label: 'r"^Hola"', categoryId: 'patron' },
      { id: 'g3', label: 'r"\\d+"', categoryId: 'patron' },
      { id: 'g4', label: 're.search(r"\\d+", texto)', categoryId: 'busca' },
      { id: 'g5', label: 're.findall(r"\\d+", texto)', categoryId: 'busca' },
      { id: 'g6', label: 're.match(r"(\\d{4})-(\\d{2})", fecha)', categoryId: 'busca' },
      { id: 'g7', label: 'match.group(0)', categoryId: 'grupo' },
      { id: 'g8', label: 'match.group(1)', categoryId: 'grupo' },
      { id: 'g9', label: 're.sub(r"\\d+", "#", texto)', categoryId: 'reemplazo' },
    ],
  },
  41: {
    id: 'clases-python',
    title: 'La fábrica de dragones',
    instructions:
      'Separa el molde, la criatura, sus datos y sus acciones en Python.',
    categories: [
      { id: 'clase', label: 'Clase · el molde', icon: '🏗️' },
      { id: 'objeto', label: 'Objeto · la criatura', icon: '🐉' },
      { id: 'atributo', label: 'Atributo · un dato', icon: '🏷️' },
      { id: 'metodo', label: 'Método · una acción', icon: '⚡' },
    ],
    items: [
      { id: 'd1', label: 'class Dragon:', categoryId: 'clase' },
      { id: 'd2', label: 'Dragon("Chispa")', categoryId: 'objeto' },
      { id: 'd3', label: 'self.nombre', categoryId: 'atributo' },
      { id: 'd4', label: 'self.nivel', categoryId: 'atributo' },
      { id: 'd5', label: 'def rugir(self):', categoryId: 'metodo' },
      { id: 'd6', label: '__init__', categoryId: 'metodo' },
      { id: 'd7', label: 'chispa.rugir()', categoryId: 'metodo' },
    ],
  },
  57: {
    id: 'castillo-python',
    title: 'El castillo de la serpiente',
    instructions:
      'Clasifica las piezas de la arquitectura hexagonal en Python: dominio, puerto y adaptador.',
    categories: [
      { id: 'dominio', label: 'Dominio · el núcleo', icon: '🏰' },
      { id: 'puerto', label: 'Puerto · el contrato', icon: '🔌' },
      { id: 'adaptador', label: 'Adaptador · el conector', icon: '🔧' },
    ],
    items: [
      { id: 'q1', label: 'Heroe', categoryId: 'dominio' },
      { id: 'q2', label: 'CrearHeroe', categoryId: 'dominio' },
      { id: 'q3', label: 'IGuardarHeroe', categoryId: 'puerto' },
      { id: 'q4', label: 'Protocol', categoryId: 'puerto' },
      { id: 'q5', label: 'GuardarHeroeEnMemoria', categoryId: 'adaptador' },
      { id: 'q6', label: 'MySqlHeroeRepository', categoryId: 'adaptador' },
    ],
  },
};
