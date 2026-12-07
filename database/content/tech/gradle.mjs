import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'gradle',
  language: 'gradle',
  name: 'Gradle',
  prefix: 'grad',
  fence: 'kotlin',
  runner: 'validate',
  intro:
    'Gradle modela la build como un grafo de tareas y usa Kotlin DSL para configurarla. Es rápido por su build incremental y su caché, y escala desde un proyecto pequeño hasta builds multi-módulo complejas.',
  pitfalls: [
    'No ejecutes trabajo pesado en la fase de configuración; hazlo dentro de una tarea.',
    'Evita depender del orden de declaración de tareas; declara dependencias explícitas.',
    'Un plugin aplicado en el subproyecto equivocado puede duplicar configuración.',
    'No guardes secretos en gradle.properties versionado.',
    'La caché de configuración falla si una tarea lee el entorno sin declararlo.',
    'Fija la versión del wrapper para que la build sea reproducible.',
  ],
  modules: [
    [
      'Qué es Gradle',
      'Entiende el modelo de tareas y por qué es más flexible que un ciclo fijo.',
      'Tarea::Unidad de trabajo con entradas y salidas.|Grafo::Gradle ejecuta solo las tareas necesarias y en orden.|Plugin::Añade tareas, convenciones y configuración.|Kotlin DSL::build.gradle.kts es el formato recomendado.',
      `plugins {
    java
}

tasks.register("saludar") {
    doLast {
        println("Hola desde Gradle")
    }
}`,
    ],
    [
      'Wrapper',
      'Fija la versión de Gradle y ejecuta la build sin instalación global.',
      'gradlew::Script de Unix.|gradlew.bat::Script de Windows.|gradle-wrapper.properties::Declara la distribución.|CI::El wrapper garantiza la misma versión para todo el equipo.',
      `./gradlew --version
./gradlew build
./gradlew tasks --all
./gradlew wrapper --gradle-version 8.10`,
    ],
    [
      'build.gradle.kts',
      'Configura un proyecto Java con plugins, repositorios y dependencias.',
      'plugins::Declara plugins de forma tipada.|group y version::Coordenadas del artefacto.|repositories::De dónde se descargan dependencias.|dependencies::Qué necesita el proyecto.',
      `plugins {
    java
    application
}

group = "dev.codequest"
version = "1.0.0"

repositories {
    mavenCentral()
}

dependencies {
    testImplementation("org.junit.jupiter:junit-jupiter:5.10.2")
}

application {
    mainClass.set("dev.codequest.App")
}`,
    ],
    [
      'settings.gradle.kts',
      'Define el nombre del proyecto y los módulos incluidos.',
      'rootProject.name::Nombre de la build.|include::Registra subproyectos.|dependencyResolutionManagement::Centraliza repositorios.|pluginManagement::Configura repositorios de plugins.',
      `rootProject.name = "codequest"

include("dominio", "api", "infraestructura")

dependencyResolutionManagement {
    repositories {
        mavenCentral()
    }
}`,
    ],
    [
      'Tareas',
      'Crea tareas propias con entradas y salidas claras.',
      'register::Registra una tarea de forma perezosa.|doLast::Añade una acción al final.|inputs y outputs::Permiten que Gradle sepa cuándo reejecutar.|dependsOn::Declara que una tarea necesita otra.',
      `tasks.register("contarArchivos") {
    val origen = layout.projectDirectory.dir("src")
    inputs.dir(origen)
    doLast {
        val total = origen.asFile.walkTopDown().count { it.isFile }
        println("Archivos: " + total)
    }
}`,
    ],
    [
      'Plugins',
      'Aplica capacidades reutilizables sin copiar configuración.',
      'plugins block::Aplica plugins del portal o del core.|id::Identificador del plugin.|version::Versión del plugin externo.|apply(false)::Descarga el plugin sin aplicarlo al proyecto actual.',
      `plugins {
    java
    id("org.springframework.boot") version "3.3.0"
    id("io.spring.dependency-management") version "1.1.5"
}

group = "dev.codequest"
version = "1.0.0"`,
    ],
    [
      'Java plugin',
      'Compila, prueba y empaqueta con las convenciones de Java.',
      'sourceSets::Define dónde están las fuentes y recursos.|java.toolchain::Fija la versión de Java.|jar::Genera el artefacto.|assemble::Agrupa las tareas de empaquetado.',
      `plugins {
    java
}

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(21))
    }
}

tasks.jar {
    manifest {
        attributes["Main-Class"] = "dev.codequest.App"
    }
}`,
    ],
    [
      'Dependencias',
      'Declara librerías en la configuración adecuada.',
      'implementation::Dependencia de compilación y ejecución.|api::Se expone a consumidores del módulo.|testImplementation::Solo para pruebas.|runtimeOnly::Se necesita al ejecutar pero no al compilar.',
      `dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("com.fasterxml.jackson.module:jackson-module-kotlin")
    testImplementation("org.springframework.boot:spring-boot-starter-test")
    runtimeOnly("com.mysql:mysql-connector-j")
}`,
    ],
    [
      'Configuraciones',
      'Crea conjuntos de dependencias con un propósito concreto.',
      'Configuration::Grupo de dependencias resoluble.|extendsFrom::Hereda dependencias de otra configuración.|canBeResolved::Indica si se puede convertir en classpath.|Uso::Herramientas de código, integración o tareas propias.',
      `val integracion by configurations.creating {
    extendsFrom(configurations.testImplementation.get())
}

dependencies {
    integracion("org.testcontainers:mysql:1.19.8")
}

tasks.register<Test>("integrationTest") {
    testClassesDirs = sourceSets.test.get().output.classesDirs
    classpath = sourceSets.test.get().runtimeClasspath + integracion
}`,
    ],
    [
      'Repositorios',
      'Configura de dónde se descargan artefactos y plugins.',
      'mavenCentral::Repositorio público más común.|mavenLocal::Caché local para pruebas.|exclusiveContent::Restringe un grupo a un repositorio.|content filters::Evita buscar en todos los repositorios.',
      `repositories {
    mavenCentral()
    maven {
        url = uri("https://nexus.codequest.dev/repository/maven-public/")
        content {
            includeGroup("dev.codequest")
        }
    }
}`,
    ],
    [
      'Version catalog',
      'Centraliza versiones y alias en libs.versions.toml.',
      'libs.versions.toml::Archivo de catálogo.|versions::Declara versiones.|libraries::Declara dependencias con alias.|bundles::Agrupa varias librerías.',
      `[versions]
spring = "3.3.0"
junit = "5.10.2"

[libraries]
spring-web = { module = "org.springframework.boot:spring-boot-starter-web", version.ref = "spring" }
junit = { module = "org.junit.jupiter:junit-jupiter", version.ref = "junit" }

[bundles]
testing = ["junit"]`,
    ],
    [
      'Toolchains',
      'Compila con una versión de Java concreta sin depender del JDK global.',
      'toolchain::Solicita una versión de Java.|languageVersion::Nivel del lenguaje.|vendor::Puede fijar el proveedor.|Auto-download::Gradle puede descargar el JDK si está configurado.',
      `java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(21))
        vendor.set(JvmVendorSpec.ADOPTIUM)
    }
}`,
    ],
    [
      'Kotlin DSL',
      'Aprovecha el tipado y el autocompletado al configurar la build.',
      'build.gradle.kts::Script Kotlin.|tasks.named::Configura una tarea existente.|Provider::Valor perezoso que se evalúa cuando hace falta.|Extension::Bloque tipado de un plugin.',
      `tasks.named<Test>("test") {
    useJUnitPlatform()
    testLogging {
        events("passed", "skipped", "failed")
    }
}`,
    ],
    [
      'Properties',
      'Configura valores de build sin hardcodearlos en el script.',
      'gradle.properties::Propiedades del proyecto y de Gradle.|-P::Pasa una propiedad por línea de comandos.|providers.gradleProperty::Lectura perezosa y segura.|Secretos::Usa variables de entorno o un gestor de secretos.',
      `# gradle.properties
org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
org.gradle.parallel=true
org.gradle.caching=true
codequest.env=dev`,
    ],
    [
      'Multi-proyecto',
      'Divide la build en módulos con dependencias explícitas.',
      'include::Declara subproyectos en settings.|project(":api")::Referencia a otro módulo.|implementation(project(":dominio"))::Dependencia entre módulos.|subprojects::Configuración común, con moderación.',
      `// settings.gradle.kts
rootProject.name = "codequest"
include("dominio", "api", "infraestructura")

// api/build.gradle.kts
dependencies {
    implementation(project(":dominio"))
    implementation(project(":infraestructura"))
}`,
    ],
    [
      'Composite builds',
      'Incluye otra build como dependencia sin publicarla antes.',
      'includeBuild::Incluye una build externa.|dependency substitution::Sustituye una coordenada por un proyecto local.|Ventaja::Desarrollo conjunto de librería y consumidor.|CI::La build compuesta debe ser reproducible.',
      `// settings.gradle.kts
includeBuild("../codequest-sdk") {
    dependencySubstitution {
        substitute(module("dev.codequest:sdk")).using(project(":"))
    }
}`,
    ],
    [
      'Build incremental',
      'Deja que Gradle reutilice trabajo cuando las entradas no cambian.',
      'Inputs::Archivos, propiedades y valores que afectan la tarea.|Outputs::Archivos que produce.|Up-to-date::Si nada cambió, la tarea se omite.|Task provider::Declara dependencias perezosas para no romper la incrementalidad.',
      `tasks.register("generarVersion") {
    val version = project.version.toString()
    inputs.property("version", version)
    val salida = layout.buildDirectory.file("version.txt")
    outputs.file(salida)
    doLast {
        salida.get().asFile.writeText(version)
    }
}`,
    ],
    [
      'Build cache',
      'Comparte resultados entre máquinas y ramas.',
      'org.gradle.caching=true::Activa la caché local.|Remote cache::Configura una caché compartida.|Relocatable::La caché funciona mejor si las rutas no son absolutas.|Invalidación::Cambiar entradas invalida la entrada.',
      `# gradle.properties
org.gradle.caching=true
org.gradle.parallel=true
org.gradle.configuration-cache=true
org.gradle.configuration-cache.problems=warn`,
    ],
    [
      'Pruebas',
      'Configura JUnit y informes legibles para el equipo.',
      'useJUnitPlatform::Activa JUnit 5.|testLogging::Muestra eventos durante la ejecución.|maxParallelForks::Paraleliza pruebas.|reports::Genera HTML y XML.',
      `tasks.test {
    useJUnitPlatform()
    maxParallelForks = 2
    testLogging {
        events("passed", "failed", "skipped")
        exceptionFormat = org.gradle.api.tasks.testing.logging.TestExceptionFormat.FULL
    }
}`,
    ],
    [
      'Cobertura con JaCoCo',
      'Mide qué líneas ejecutan las pruebas y publica el informe.',
      'jacoco::Plugin de cobertura.|jacocoTestReport::Genera el informe.|verification::Puede fallar si la cobertura baja.|Exclusiones::Excluye código generado, no lógica propia.',
      `plugins {
    java
    jacoco
}

tasks.jacocoTestReport {
    reports {
        xml.required.set(true)
        html.required.set(true)
    }
}

tasks.test {
    finalizedBy(tasks.jacocoTestReport)
}`,
    ],
    [
      'Publicación',
      'Publica artefactos en un repositorio con metadatos correctos.',
      'maven-publish::Plugin de publicación.|publications::Declara el artefacto.|repositories::Destino de la publicación.|credentials::Se leen de properties o variables de entorno.',
      `plugins {
    java
    \`maven-publish\`
}

publishing {
    publications {
        create<MavenPublication>("mavenJava") {
            from(components["java"])
        }
    }
    repositories {
        maven {
            url = uri("https://nexus.codequest.dev/repository/releases/")
        }
    }
}`,
    ],
    [
      'Shadow jar',
      'Genera un jar ejecutable con todas las dependencias.',
      'com.github.johnrengelman.shadow::Plugin para uber-jars.|shadowJar::Tarea que empaqueta dependencias.|Main-Class::Clase de entrada del jar.|MergeServiceFiles::Evita conflictos de recursos.',
      `plugins {
    java
    id("com.github.johnrengelman.shadow") version "8.1.1"
}

tasks.shadowJar {
    archiveBaseName.set("codequest")
    archiveClassifier.set("all")
    mergeServiceFiles()
}`,
    ],
    [
      'Calidad de código',
      'Automatiza formato y análisis estático en la build.',
      'spotless::Formatea código de forma reproducible.|checkstyle::Analiza convenciones.|detekt::Análisis para Kotlin.|check::Engancha la verificación a la build.',
      `plugins {
    java
    id("com.diffplug.spotless") version "6.25.0"
}

spotless {
    java {
        target("src/**/*.java")
        googleJavaFormat()
    }
}`,
    ],
    [
      'Tareas personalizadas',
      'Escribe tareas propias con lógica clara y reutilizable.',
      'DefaultTask::Clase base para una tarea tipada.|@TaskAction::Método que ejecuta la tarea.|Property::Entrada tipada y perezosa.|Group y description::Mejoran la ayuda de ./gradlew tasks.',
      `abstract class InformeTask : DefaultTask() {
    @get:Input
    abstract val nombre: Property<String>

    @TaskAction
    fun generar() {
        println("Informe de " + nombre.get())
    }
}

tasks.register<InformeTask>("informe") {
    nombre.set("misiones")
}`,
    ],
    [
      'Dependencias entre tareas',
      'Declara el orden real y evita depender de la suerte.',
      'dependsOn::Una tarea necesita otra.|mustRunAfter::Ordena sin implicar necesidad.|finalizedBy::Ejecuta una tarea al terminar.|Providers::Evita resolver valores antes de tiempo.',
      `val compilar = tasks.named("compileJava")
val empaquetar = tasks.named("jar")

empaquetar.configure {
    dependsOn(compilar)
    doLast {
        println("Jar listo")
    }
}`,
    ],
    [
      'Caché de configuración',
      'Reutiliza la fase de configuración entre ejecuciones.',
      'configuration-cache::Guarda el grafo de tareas configurado.|Problemas::Una tarea que lee el entorno sin declararlo invalida la caché.|Provider API::Usa providers en lugar de valores resueltos.|Beneficio::Builds más rápidas y reproducibles.',
      `# gradle.properties
org.gradle.configuration-cache=true
org.gradle.configuration-cache.problems=warn
org.gradle.parallel=true
org.gradle.caching=true`,
    ],
    [
      'Entornos y perfiles',
      'Cambia configuración sin duplicar el script de build.',
      'Property::Valor externo leído con providers.|Environment::Variables del sistema.|Build variants::Configuraciones separadas por entorno.|Secretos::Nunca en gradle.properties versionado.',
      `val entorno = providers.gradleProperty("env").orElse("dev")

tasks.register("mostrarEntorno") {
    val valor = entorno
    doLast {
        println("Entorno: " + valor.get())
    }
}`,
    ],
    [
      'Solución de problemas',
      'Diagnostica la build con informes, stacktraces y escaneos.',
      '--stacktrace::Muestra la causa completa.|--info y --debug::Aumentan el detalle.|--scan::Publica un build scan.|--dry-run::Lista las tareas sin ejecutarlas.',
      `./gradlew build --stacktrace
./gradlew build --info
./gradlew build --scan
./gradlew build --dry-run`,
    ],
    [
      'Integración continua',
      'Ejecuta la misma build en el servidor y guarda los informes.',
      'clean build::Punto de partida reproducible.|--no-daemon::Evita procesos persistentes en CI.|Informes::Publica resultados de pruebas y cobertura.|Caché::Configura una caché remota si el CI lo permite.',
      `./gradlew clean build --no-daemon --stacktrace
./gradlew test --continue
./gradlew jacocoTestReport`,
    ],
    [
      'Proyecto final: build multi-módulo',
      'Une plugins, módulos, pruebas, cobertura y publicación.',
      'settings::Declara los módulos y repositorios.|Convenciones::Aplica Java y pruebas en todos los módulos.|Calidad::Cobertura y formato en la verificación.|Publicación::Solo los artefactos públicos.',
      `// settings.gradle.kts
rootProject.name = "codequest"
include("dominio", "api")

// build.gradle.kts
plugins {
    java
    jacoco
}

allprojects {
    group = "dev.codequest"
    version = "1.0.0"
    repositories {
        mavenCentral()
    }
}`,
    ],
  ],
});
