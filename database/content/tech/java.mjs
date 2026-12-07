import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'java',
  language: 'java',
  name: 'Java 8+',
  prefix: 'java',
  fence: 'java',
  runner: 'java',
  intro:
    'Java compila a bytecode y se ejecuta en la JVM; por eso el mismo programa funciona en Windows, Linux y macOS. Escribir código claro y tipado es la base para Spring, Android y servicios de gran escala.',
  pitfalls: [
    'Compara texto con equals, no con el operador ==, porque == compara referencias.',
    'La división entre enteros descarta los decimales: usa double cuando necesites precisión.',
    'Un arreglo tiene tamaño fijo; si necesitas crecer usa ArrayList.',
    'Los índices empiezan en 0 y el último válido es length - 1.',
    'Cierra los recursos con try-with-resources cuando trabajes con archivos o conexiones.',
    'No mezcles lógica de negocio con la salida por consola: separa métodos y clases.',
  ],
  modules: [
    [
      'Variables y tipos',
      'Declara datos tipados para representar la ficha de un héroe sin perder información.',
      'Variable y tipo::Una variable en Java declara primero el tipo y después el nombre, y ese tipo decide qué valores acepta.|Primitivos::int guarda enteros, double decimales, boolean verdadero o falso y char un carácter.|Texto::String es una clase inmutable: cada operación de texto crea un valor nuevo en lugar de modificarlo.|Constantes::final impide reasignar una variable y deja claro qué valores son configuración fija.',
      `public class Main {
    public static void main(String[] args) {
        String nombre = "Nova";
        int energia = 80;
        double poder = 12.5;
        boolean activo = true;
        System.out.println(nombre + " | " + energia + " | " + poder + " | " + activo);
    }
}`,
    ],
    [
      'Operadores y expresiones',
      'Calcula daño, restos y promedios respetando la precedencia de operadores.',
      'Aritmética::Suma, resta, multiplicación, división y módulo se combinan con paréntesis cuando quieres forzar el orden.|Precedencia::La multiplicación se evalúa antes que la suma, igual que en matemáticas.|División entera::Si ambos operandos son int el resultado es int y los decimales se descartan.|Incremento::Los operadores ++ y -- cambian una variable en una unidad y tienen variantes prefijas y posfijas.',
      `public class Main {
    public static void main(String[] args) {
        int ataque = 7;
        int bonus = 3;
        int total = (ataque + bonus) * 2;
        System.out.println("Daño: " + total);
        System.out.println("Resto: " + (total % 5));
    }
}`,
    ],
    [
      'Condicionales',
      'Toma decisiones con if, else if y operadores lógicos.',
      'if::Ejecuta un bloque solo cuando la condición es verdadera.|else if::Permite encadenar alternativas y se evalúa en orden hasta encontrar una que se cumpla.|Operadores lógicos::&& exige que ambas condiciones se cumplan, || basta con una y ! niega un valor.|Legibilidad::Es mejor una condición clara por rama que una expresión enorme y difícil de leer.',
      `public class Main {
    public static void main(String[] args) {
        int energia = 35;
        if (energia >= 50) {
            System.out.println("Listo para luchar");
        } else if (energia >= 20) {
            System.out.println("Necesito una poción");
        } else {
            System.out.println("Huyo al refugio");
        }
    }
}`,
    ],
    [
      'Bucles',
      'Repite acciones con for, while y controla el flujo con break y continue.',
      'for::Agrupa inicialización, condición e incremento en una sola cabecera.|while::Repite mientras la condición sea verdadera y es útil cuando no sabes cuántas vueltas habrá.|break y continue::break sale del bucle y continue salta a la siguiente iteración.|Bucle infinito::Si la condición nunca cambia, el programa no termina; revisa siempre la variable de control.',
      `public class Main {
    public static void main(String[] args) {
        int suma = 0;
        for (int i = 1; i <= 5; i++) {
            suma += i;
        }
        System.out.println("Suma: " + suma);
    }
}`,
    ],
    [
      'Métodos',
      'Divide el programa en métodos con parámetros y valor de retorno.',
      'Firma::El nombre, los tipos de parámetros y el tipo de retorno identifican un método.|return::Devuelve un valor al llamador y termina la ejecución del método.|static::Un método static pertenece a la clase y se puede llamar sin crear un objeto.|Responsabilidad única::Cada método debe resolver una tarea pequeña y tener un nombre que explique qué hace.',
      `public class Main {
    static int danoTotal(int base, int golpes) {
        return base * golpes;
    }
    public static void main(String[] args) {
        System.out.println("Daño: " + danoTotal(8, 3));
    }
}`,
    ],
    [
      'Arreglos',
      'Guarda varios valores del mismo tipo y recórrelos con índices o for-each.',
      'Arreglo::Un arreglo tiene tamaño fijo y se crea con new o con una lista literal entre llaves.|Índices::La posición empieza en 0 y se accede con corchetes.|for-each::Recorre todos los elementos sin gestionar índices cuando no necesitas la posición.|length::La propiedad length indica cuántos elementos caben en el arreglo.',
      `public class Main {
    public static void main(String[] args) {
        int[] vidas = {3, 5, 2};
        int total = 0;
        for (int vida : vidas) total += vida;
        System.out.println("Vidas: " + total);
    }
}`,
    ],
    [
      'Objetos y clases',
      'Modela un héroe con una clase, un constructor y un método propio.',
      'Clase::Es el molde que define qué datos y comportamientos tendrá un objeto.|Constructor::Inicializa el estado del objeto cuando se usa new.|this::Distingue el campo del objeto del parámetro con el mismo nombre.|Método de instancia::Trabaja con los datos del objeto concreto y puede leer sus campos.',
      `public class Main {
    static class Heroe {
        String nombre;
        int nivel;
        Heroe(String nombre, int nivel) {
            this.nombre = nombre;
            this.nivel = nivel;
        }
        String ficha() { return nombre + " nivel " + nivel; }
    }
    public static void main(String[] args) {
        Heroe h = new Heroe("Nova", 7);
        System.out.println(h.ficha());
    }
}`,
    ],
    [
      'Encapsulación',
      'Protege el estado con campos privados y métodos que validan los cambios.',
      'private::Oculta el campo para que solo la propia clase pueda modificarlo.|Getter::Expone una lectura controlada del estado.|Validación::Un método público puede comprobar reglas antes de cambiar un valor.|Invariante::La encapsulación mantiene siempre verdadera una regla del negocio, como no tener saldo negativo.',
      `public class Main {
    static class Cuenta {
        private int monedas;
        Cuenta(int monedas) { this.monedas = monedas; }
        void gastar(int cantidad) {
            if (cantidad <= monedas) monedas -= cantidad;
        }
        int saldo() { return monedas; }
    }
    public static void main(String[] args) {
        Cuenta c = new Cuenta(100);
        c.gastar(30);
        System.out.println("Saldo: " + c.saldo());
    }
}`,
    ],
    [
      'Herencia',
      'Comparte comportamiento entre clases con extends y sobrescritura.',
      'extends::Una clase hija hereda campos y métodos de la clase padre.|super::Llama al constructor o al método de la clase padre.|Sobrescritura::La clase hija puede redefinir un método manteniendo la misma firma.|Reutilización::La herencia sirve cuando existe una relación real de especialización, no para ahorrar líneas.',
      `public class Main {
    static class Personaje {
        String nombre = "Héroe";
        String saludar() { return "Soy " + nombre; }
    }
    static class Mago extends Personaje {
        Mago() { nombre = "Nova"; }
    }
    public static void main(String[] args) {
        System.out.println(new Mago().saludar());
    }
}`,
    ],
    [
      'Polimorfismo',
      'Trata objetos diferentes a través de un tipo común y decide el comportamiento en tiempo de ejecución.',
      'Tipo base::Una variable del tipo padre puede apuntar a un objeto del tipo hijo.|Método sobrescrito::La JVM ejecuta la versión del objeto real, no la del tipo declarado.|Acoplamiento::El código cliente depende del tipo base y no de cada subclase.|Extensibilidad::Puedes añadir una subclase nueva sin cambiar el código que ya usaba el tipo base.',
      `public class Main {
    static class Personaje {
        String accion() { return "camina"; }
    }
    static class Dragon extends Personaje {
        String accion() { return "vuela"; }
    }
    public static void main(String[] args) {
        Personaje p = new Dragon();
        System.out.println(p.accion());
    }
}`,
    ],
    [
      'Interfaces',
      'Define contratos que varias clases pueden implementar.',
      'interface::Declara métodos que una clase se compromete a implementar.|implements::Una clase puede implementar varias interfaces y adoptar varios contratos.|Contrato::El cliente solo necesita saber qué métodos existen, no cómo se implementan.|Desacoplamiento::Programar contra interfaces facilita cambiar la implementación sin tocar al cliente.',
      `public class Main {
    interface Curador {
        String curar();
    }
    static class Mago implements Curador {
        public String curar() { return "Curación +20"; }
    }
    public static void main(String[] args) {
        Curador c = new Mago();
        System.out.println(c.curar());
    }
}`,
    ],
    [
      'Clases abstractas',
      'Comparte código base y obliga a las subclases a completar un método abstracto.',
      'abstract::Una clase abstracta no se instancia directamente.|Método abstracto::No tiene cuerpo y cada subclase debe implementarlo.|Código compartido::La clase abstracta puede ofrecer métodos concretos que usan el método abstracto.|Elección::Usa clase abstracta cuando quieras compartir estado y comportamiento base.',
      `public class Main {
    static abstract class Enemigo {
        abstract int dano();
        String atacar() { return "Ataque de " + dano(); }
    }
    static class Goblin extends Enemigo {
        int dano() { return 7; }
    }
    public static void main(String[] args) {
        System.out.println(new Goblin().atacar());
    }
}`,
    ],
    [
      'Excepciones',
      'Señala errores con excepciones y recupérate con try/catch.',
      'try::Envuelve el código que puede fallar.|catch::Recibe la excepción y decide cómo responder.|throw::Lanza una excepción cuando se rompe una regla del negocio.|Mensaje::Un buen mensaje explica qué falló y cómo corregirlo.',
      `public class Main {
    static int dividir(int a, int b) {
        if (b == 0) throw new IllegalArgumentException("No se divide entre cero");
        return a / b;
    }
    public static void main(String[] args) {
        try {
            System.out.println(dividir(10, 2));
            System.out.println(dividir(5, 0));
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}`,
    ],
    [
      'Listas',
      'Crea colecciones que crecen y se recorren con ArrayList.',
      'List::La interfaz List define una colección ordenada y permite elementos repetidos.|ArrayList::Es la implementación más común y crece de forma dinámica.|add y size::Añaden elementos y consultan cuántos hay.|for-each::Recorre la lista en orden sin exponer índices.',
      `import java.util.ArrayList;
import java.util.List;
public class Main {
    public static void main(String[] args) {
        List<String> equipo = new ArrayList<String>();
        equipo.add("Nova");
        equipo.add("Lumen");
        System.out.println(equipo.size() + " héroes");
        for (String nombre : equipo) System.out.println(nombre);
    }
}`,
    ],
    [
      'Mapas y conjuntos',
      'Busca valores por clave con HashMap y evita duplicados con HashSet.',
      'Map::Un mapa asocia claves únicas con valores.|put::Inserta o reemplaza el valor de una clave.|get::Devuelve el valor asociado o null si la clave no existe.|Set::Un conjunto no admite duplicados y sirve para comprobar pertenencia.',
      `import java.util.HashMap;
import java.util.Map;
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> puntos = new HashMap<String, Integer>();
        puntos.put("Nova", 30);
        puntos.put("Lumen", 20);
        puntos.put("Nova", 45);
        System.out.println("Nova: " + puntos.get("Nova"));
        System.out.println("Total: " + puntos.size());
    }
}`,
    ],
    [
      'Genéricos',
      'Escribe código reutilizable que funcione con distintos tipos sin perder seguridad.',
      'Genérico::Un parámetro de tipo como T se sustituye por un tipo concreto al usar la clase o el método.|Seguridad de tipos::El compilador detecta usos incorrectos antes de ejecutar.|Reutilización::Una misma estructura sirve para texto, números o tus propias clases.|Borrado::En tiempo de ejecución los genéricos se borran, por eso no puedes usar new T().',
      `public class Main {
    static <T> T primero(T[] items) {
        return items[0];
    }
    public static void main(String[] args) {
        String[] nombres = {"Nova", "Lumen"};
        Integer[] niveles = {7, 3};
        System.out.println(primero(nombres) + " / " + primero(niveles));
    }
}`,
    ],
    [
      'Streams',
      'Procesa colecciones con operaciones encadenadas y sin bucles manuales.',
      'stream::Convierte una colección en un flujo de elementos procesables.|filter::Descarta elementos que no cumplen una condición.|map::Transforma cada elemento en otro valor.|reduce o sum::Combina todos los elementos en un único resultado.',
      `import java.util.Arrays;
import java.util.List;
public class Main {
    public static void main(String[] args) {
        List<Integer> puntos = Arrays.asList(10, 25, 40, 15);
        int total = puntos.stream()
            .filter(p -> p >= 20)
            .mapToInt(Integer::intValue)
            .sum();
        System.out.println("Total filtrado: " + total);
    }
}`,
    ],
    [
      'Lambdas',
      'Expresa comportamiento como un valor y pásalo a métodos y colecciones.',
      'Lambda::Una función anónima con parámetros, flecha y cuerpo.|Interfaz funcional::Una interfaz con un único método abstracto puede recibir una lambda.|Comparator::Permite ordenar sin crear una clase auxiliar.|Legibilidad::Una lambda corta aclara la intención; si crece demasiado, extrae un método.',
      `import java.util.Arrays;
import java.util.Collections;
import java.util.List;
public class Main {
    public static void main(String[] args) {
        List<String> nombres = Arrays.asList("Lumen", "Nova", "Aria");
        Collections.sort(nombres, (a, b) -> a.compareTo(b));
        System.out.println(nombres);
    }
}`,
    ],
    [
      'Fechas',
      'Trabaja con LocalDate, sumas de días y formatos legibles.',
      'LocalDate::Representa una fecha sin hora y sin zona horaria.|plusDays::Crea una fecha nueva sumando días sin modificar la original.|DateTimeFormatter::Convierte una fecha a texto con el patrón que elijas.|Inmutabilidad::Los objetos de fecha son inmutables: cada operación devuelve uno nuevo.',
      `import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
public class Main {
    public static void main(String[] args) {
        LocalDate inicio = LocalDate.of(2026, 1, 10);
        LocalDate fin = inicio.plusDays(21);
        DateTimeFormatter f = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        System.out.println("Fin: " + fin.format(f));
    }
}`,
    ],
    [
      'Texto avanzado',
      'Limpia, reemplaza y analiza cadenas con los métodos de String.',
      'trim::Elimina espacios al principio y al final.|replace::Sustituye todas las apariciones de un texto.|split::Divide una cadena usando un separador y devuelve un arreglo.|toUpperCase::Devuelve una copia en mayúsculas sin cambiar el original.',
      `public class Main {
    public static void main(String[] args) {
        String frase = "  Nova vence al dragon  ";
        String limpia = frase.trim().replace("dragon", "DRAGÓN");
        System.out.println(limpia.toUpperCase());
        System.out.println("Palabras: " + limpia.split(" ").length);
    }
}`,
    ],
    [
      'Enums',
      'Representa un conjunto cerrado de valores con nombre y comportamiento.',
      'enum::Define un tipo con un número fijo de constantes.|name::Devuelve el nombre textual de la constante.|ordinal::Devuelve su posición en la declaración.|Uso::Un enum evita cadenas mágicas y hace que el compilador revise los valores válidos.',
      `public class Main {
    enum Rango { APRENDIZ, GUERRERO, MAESTRO }
    public static void main(String[] args) {
        Rango r = Rango.GUERRERO;
        System.out.println(r.name() + " ordinal " + r.ordinal());
    }
}`,
    ],
    [
      'Anotaciones',
      'Añade metadatos declarativos que frameworks como Spring leen en tiempo de ejecución.',
      'Anotación::Es una marca con forma @Nombre que añade información a una clase o método.|Retención::RetentionPolicy.RUNTIME permite que la anotación se consulte al ejecutar.|Metadatos::Las anotaciones no cambian por sí solas el comportamiento: alguien debe leerlas.|Frameworks::Spring, JPA y JUnit usan anotaciones para configurar el código sin XML.',
      `import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
public class Main {
    @Retention(RetentionPolicy.RUNTIME)
    @interface Mision {
        String value();
    }
    @Mision("rescatar")
    static class Heroe { }
    public static void main(String[] args) {
        System.out.println("Anotación declarada");
    }
}`,
    ],
    [
      'Expresiones regulares',
      'Valida y extrae patrones de texto con regex.',
      'Patrón::Una expresión regular describe una familia de cadenas válidas.|matches::Comprueba si toda la cadena cumple el patrón.|Clases de caracteres::[a-z] acepta una letra minúscula y + indica una o más repeticiones.|Anclas::^ y $ fijan el inicio y el final para no aceptar coincidencias parciales.',
      `public class Main {
    public static void main(String[] args) {
        String correo = "nova@codequest.dev";
        boolean valido = correo.matches("[a-z]+@[a-z.]+");
        System.out.println("Correo válido: " + valido);
    }
}`,
    ],
    [
      'Formato de números',
      'Presenta precios, porcentajes y códigos con un formato consistente.',
      'String.format::Construye texto con marcadores como %d, %.2f y %s.|Ancho::El número entre % y la letra indica el ancho mínimo.|Relleno::Un cero a la izquierda rellena con ceros en lugar de espacios.|Locale::El separador decimal cambia según el idioma; fija el locale cuando el formato importa.',
      `public class Main {
    public static void main(String[] args) {
        double precio = 1234.5;
        System.out.println(String.format("Precio: %.2f", precio));
        System.out.println(String.format("XP: %05d", 42));
    }
}`,
    ],
    [
      'BigDecimal',
      'Calcula dinero con precisión decimal y evita los errores del punto flotante.',
      'BigDecimal::Representa decimales exactos y permite elegir la escala.|new BigDecimal("0.10")::El constructor con texto conserva exactamente el valor indicado.|add y multiply::Devuelven un objeto nuevo en lugar de modificar el original.|Escala::setScale define cuántos decimales quieres y cómo redondear.',
      `import java.math.BigDecimal;
public class Main {
    public static void main(String[] args) {
        BigDecimal a = new BigDecimal("0.10");
        BigDecimal b = new BigDecimal("0.20");
        System.out.println(a.add(b));
    }
}`,
    ],
    [
      'Pruebas con Java',
      'Comprueba el comportamiento con aserciones antes de conectar JUnit.',
      'AssertionError::Una aserción lanza un error cuando la condición esperada no se cumple.|Caso de prueba::Cada prueba prepara datos, ejecuta una acción y comprueba un resultado.|Independencia::Una prueba no debe depender del orden ni del estado dejado por otra.|JUnit::En un proyecto real, JUnit y Maven o Gradle automatizan estas comprobaciones.',
      `public class Main {
    static void verificar(boolean condicion, String mensaje) {
        if (!condicion) throw new AssertionError(mensaje);
    }
    public static void main(String[] args) {
        int suma = 2 + 3;
        verificar(suma == 5, "La suma debe ser 5");
        System.out.println("Prueba superada");
    }
}`,
    ],
    [
      'Optional',
      'Representa un valor que puede estar ausente sin usar null a ciegas.',
      'Optional::Es un contenedor que puede tener un valor o estar vacío.|orElse::Devuelve el valor presente o un valor por defecto.|ifPresent::Ejecuta una acción solo cuando hay valor.|Diseño::Optional comunica en la firma que un resultado puede faltar.',
      `import java.util.Optional;
public class Main {
    public static void main(String[] args) {
        Optional<String> nombre = Optional.of("Nova");
        System.out.println(nombre.orElse("Anónimo"));
        System.out.println(Optional.empty().orElse("Anónimo"));
    }
}`,
    ],
    [
      'Streams avanzados',
      'Agrupa y cuenta elementos con Collectors.',
      'Collectors::Conjunto de utilidades para convertir un stream en lista, mapa o número.|groupingBy::Agrupa elementos por una clave calculada.|counting::Cuenta cuántos elementos caen en cada grupo.|Pipeline::Cada etapa transforma el flujo y solo la operación final lo consume.',
      `import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
public class Main {
    public static void main(String[] args) {
        List<String> equipo = Arrays.asList("Nova", "Lumen", "Nova");
        Map<String, Long> conteo = equipo.stream()
            .collect(Collectors.groupingBy(n -> n, Collectors.counting()));
        System.out.println(conteo);
    }
}`,
    ],
    [
      'Diseño SOLID',
      'Aplica interfaces pequeñas y responsabilidades claras en Java.',
      'Responsabilidad única::Una clase debe tener una sola razón para cambiar.|Abierto/cerrado::Puedes añadir comportamiento con nuevas implementaciones sin modificar el cliente.|Inversión de dependencias::El código de alto nivel depende de abstracciones, no de detalles.|Interfaces pequeñas::Es mejor un contrato enfocado que una interfaz con métodos que nadie usa.',
      `import java.util.Arrays;
import java.util.List;
public class Main {
    interface Regla {
        boolean cumple(int nivel);
    }
    static int contar(List<Integer> niveles, Regla regla) {
        int total = 0;
        for (int nivel : niveles) if (regla.cumple(nivel)) total++;
        return total;
    }
    public static void main(String[] args) {
        List<Integer> niveles = Arrays.asList(2, 7, 9, 4);
        System.out.println("Veteranos: " + contar(niveles, n -> n >= 5));
    }
}`,
    ],
    [
      'Proyecto final: agenda de misiones',
      'Integra clases, listas, encapsulación y bucles en un programa completo.',
      'Modelo::Cada misión es un objeto con nombre y estado de completada.|Colección::ArrayList guarda las misiones y permite añadir nuevas.|Recorrido::Un bucle cuenta cuántas misiones están completadas.|Cierre::Un proyecto pequeño demuestra que sabes combinar las piezas del lenguaje.',
      `import java.util.ArrayList;
import java.util.List;
public class Main {
    static class Mision {
        String nombre;
        boolean completada;
        Mision(String nombre) { this.nombre = nombre; }
        void completar() { completada = true; }
    }
    public static void main(String[] args) {
        List<Mision> misiones = new ArrayList<Mision>();
        misiones.add(new Mision("Rescate"));
        misiones.add(new Mision("Torre"));
        misiones.get(0).completar();
        int hechas = 0;
        for (Mision m : misiones) if (m.completada) hechas++;
        System.out.println("Completadas: " + hechas + "/" + misiones.size());
    }
}`,
    ],
  ],
});
