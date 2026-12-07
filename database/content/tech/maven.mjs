import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'maven',
  language: 'maven',
  name: 'Maven',
  prefix: 'mvn',
  fence: 'xml',
  runner: 'validate',
  intro:
    'Maven describe un proyecto con un pom.xml y ejecuta un ciclo de vida de fases. Las dependencias, plugins y perfiles se declaran; el resultado es una build reproducible que cualquier miembro del equipo puede repetir.',
  pitfalls: [
    'No edites archivos generados en target: se borran en la siguiente build.',
    'Una dependencia sin scope puede acabar dentro del artefacto final sin querer.',
    'Fijar versiones evita que una build cambie sola entre días.',
    'Un plugin mal configurado puede ejecutarse en una fase que no esperabas.',
    'No publiques credenciales en el pom; usa settings.xml o variables.',
    'Si la build funciona solo en tu máquina, revisa el wrapper y la versión de Java.',
  ],
  modules: [
    [
      'Qué es Maven',
      'Entiende el modelo declarativo y el repositorio local.',
      'POM::Project Object Model, el archivo que describe la build.|Repositorio local::Caché en ~/.m2 donde se guardan dependencias descargadas.|Coordenadas::groupId, artifactId y version identifican un artefacto.|Convención::Maven prefiere configuración sobre código.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
</project>`,
    ],
    [
      'Estructura estándar',
      'Coloca el código y los recursos donde Maven los espera.',
      'src/main/java::Código de producción.|src/main/resources::Configuración y recursos.|src/test/java::Pruebas automatizadas.|target::Salida generada que no se versiona.',
      `codequest-api/
  pom.xml
  src/main/java/dev/codequest/App.java
  src/main/resources/application.properties
  src/test/java/dev/codequest/AppTest.java
  target/`,
    ],
    [
      'POM mínimo',
      'Crea un proyecto válido con las coordenadas y la versión de Java.',
      'modelVersion::Siempre 4.0.0 en Maven 2 y 3.|properties::Centraliza versiones como la de Java.|maven.compiler.release::Fija la versión del lenguaje.|packaging::jar por defecto; war para aplicaciones web.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
</project>`,
    ],
    [
      'Coordenadas GAV',
      'Identifica artefactos y entiende cómo se resuelven las versiones.',
      'groupId::Organización o dominio inverso.|artifactId::Nombre del módulo.|version::Versión publicada.|SNAPSHOT::Versión en desarrollo que puede cambiar.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>misiones-service</artifactId>
    <version>2.1.0-SNAPSHOT</version>
</project>`,
    ],
    [
      'Dependencias',
      'Declara librerías y deja que Maven resuelva sus dependencias transitivas.',
      'dependency::Bloque con groupId, artifactId y version.|Transitiva::Maven trae también lo que necesita la librería.|Árbol::mvn dependency:tree muestra el origen de cada jar.|Conflicto::La dependencia más cercana suele ganar.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
            <version>3.3.0</version>
        </dependency>
    </dependencies>
</project>`,
    ],
    [
      'Scopes',
      'Controla en qué classpath y en qué artefacto termina una dependencia.',
      'compile::Disponible en compilación, pruebas y ejecución.|test::Solo para pruebas, como JUnit.|provided::La aporta el contenedor y no se empaqueta.|runtime::Necesaria al ejecutar pero no al compilar.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>5.10.2</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>`,
    ],
    [
      'Repositorios',
      'Entiende de dónde descarga Maven y cuándo configurar un repositorio privado.',
      'Central::Repositorio público por defecto.|Mirror::Copia corporativa que sustituye a Central.|settings.xml::Configura mirrors, servidores y credenciales.|Repositorio privado::Para artefactos internos de la empresa.',
      `<?xml version="1.0" encoding="UTF-8"?>
<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0">
    <mirrors>
        <mirror>
            <id>empresa</id>
            <mirrorOf>central</mirrorOf>
            <url>https://nexus.codequest.dev/repository/maven-public/</url>
        </mirror>
    </mirrors>
</settings>`,
    ],
    [
      'Ciclo de vida',
      'Conoce el orden de fases y qué hace cada comando habitual.',
      'validate::Comprueba que el proyecto es correcto.|compile::Compila el código principal.|test::Ejecuta las pruebas.|package::Genera el artefacto en target.',
      `mvn validate
mvn compile
mvn test
mvn package
mvn install`,
    ],
    [
      'Plugins',
      'Amplía la build con objetivos que se enganchan a fases.',
      'Plugin::Conjunto de goals reutilizables.|Goal::Acción concreta como compile o test.|Execution::Asocia un goal a una fase.|configuration::Ajusta el comportamiento del plugin.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.13.0</version>
            </plugin>
        </plugins>
    </build>
</project>`,
    ],
    [
      'Compiler plugin',
      'Fija la versión de Java y el encoding de la compilación.',
      'release::Compila contra una API de Java concreta.|encoding::Evita problemas con acentos.|parameters::Conserva nombres de parámetros para frameworks.|showWarnings::Muestra advertencias útiles.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.13.0</version>
                <configuration>
                    <release>21</release>
                    <encoding>UTF-8</encoding>
                    <parameters>true</parameters>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>`,
    ],
    [
      'Surefire y pruebas unitarias',
      'Ejecuta pruebas rápidas en la fase test y revisa el informe.',
      'Surefire::Plugin que ejecuta pruebas unitarias.|failsafe::Se usa para pruebas de integración.|reports::Genera informes en target/surefire-reports.|skipTests::Compila pero no ejecuta pruebas.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>3.2.5</version>
            </plugin>
        </plugins>
    </build>
</project>`,
    ],
    [
      'Failsafe e integración',
      'Separa las pruebas de integración de las unitarias.',
      'Failsafe::Ejecuta pruebas en la fase verify.|integration-test::Fase previa a verify.|*IT.java::Convención de nombres para pruebas de integración.|Fallos::No se ignoran; la build termina en error.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-failsafe-plugin</artifactId>
                <version>3.2.5</version>
                <executions>
                    <execution>
                        <goals>
                            <goal>integration-test</goal>
                            <goal>verify</goal>
                        </goals>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>`,
    ],
    [
      'Empaquetado',
      'Genera un jar o un war y entiende qué incluye.',
      'jar::Artefacto comprimido con clases y recursos.|war::Aplicación web para un contenedor de servlets.|manifest::Metadatos como la clase principal.|finalName::Nombre del archivo generado.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>
    <build>
        <finalName>codequest</finalName>
    </build>
</project>`,
    ],
    [
      'Recursos y filtrado',
      'Copia configuración y sustituye variables en la build.',
      'resources::Carpeta con archivos no Java.|filtering::Sustituye placeholders como project.version.|includes::Selecciona solo ciertos archivos.|encoding::Evita corromper textos con acentos.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <build>
        <resources>
            <resource>
                <directory>src/main/resources</directory>
                <filtering>true</filtering>
            </resource>
        </resources>
    </build>
</project>`,
    ],
    [
      'Properties',
      'Centraliza versiones y valores reutilizables.',
      'properties::Variables del POM.|project.version::Valor integrado por Maven.|reutilización::Evita repetir la misma versión en varios sitios.|Perfil::Puede sobrescribir una property.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <properties>
        <java.version>21</java.version>
        <junit.version>5.10.2</junit.version>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
</project>`,
    ],
    [
      'Perfiles',
      'Activa configuración distinta según el entorno o la máquina.',
      'profile::Conjunto de configuración opcional.|activation::Se activa por property, JDK u OS.|-P::Selecciona un perfil desde la línea de comandos.|default::Un perfil activo por defecto simplifica el uso.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <profiles>
        <profile>
            <id>dev</id>
            <activation>
                <activeByDefault>true</activeByDefault>
            </activation>
            <properties>
                <spring.profiles.active>dev</spring.profiles.active>
            </properties>
        </profile>
    </profiles>
</project>`,
    ],
    [
      'BOM e import',
      'Importa versiones coherentes sin repetirlas en cada dependencia.',
      'BOM::Bill of Materials con versiones gestionadas.|scope import::Solo válido en dependencyManagement.|Ventaja::Todas las dependencias del ecosistema comparten versiones.|Spring Boot::Publica un BOM listo para usar.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-dependencies</artifactId>
                <version>3.3.0</version>
                <type>pom</type>
                <scope>import</scope>
            </dependency>
        </dependencies>
    </dependencyManagement>
</project>`,
    ],
    [
      'Dependency management',
      'Define versiones en un solo lugar para todos los módulos.',
      'dependencyManagement::Declara versiones sin añadir la dependencia.|Hijo::El módulo hijo declara la dependencia sin versión.|Orden::El POM padre se resuelve antes que el hijo.|Control::Evita deriva de versiones entre módulos.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-parent</artifactId>
    <version>1.0.0</version>
    <packaging>pom</packaging>
    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>com.fasterxml.jackson.core</groupId>
                <artifactId>jackson-databind</artifactId>
                <version>2.17.1</version>
            </dependency>
        </dependencies>
    </dependencyManagement>
</project>`,
    ],
    [
      'Exclusiones',
      'Quita dependencias transitivas que no quieres o que causan conflictos.',
      'exclusion::Bloque dentro de una dependencia.|Conflicto::Dos versiones de la misma librería.|Alternativa::Fijar la versión correcta en dependencyManagement.|Cuidado::Excluir algo necesario rompe la ejecución.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
            <version>3.3.0</version>
            <exclusions>
                <exclusion>
                    <groupId>org.springframework.boot</groupId>
                    <artifactId>spring-boot-starter-tomcat</artifactId>
                </exclusion>
            </exclusions>
        </dependency>
    </dependencies>
</project>`,
    ],
    [
      'Multi-módulo',
      'Divide un sistema grande en módulos con builds independientes y compartidas.',
      'modules::Lista de módulos hijos.|parent::Cada hijo referencia al padre.|Reactor::Maven ordena la build según dependencias.|Ventaja::Compila solo lo necesario y separa responsabilidades.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-parent</artifactId>
    <version>1.0.0</version>
    <packaging>pom</packaging>
    <modules>
        <module>dominio</module>
        <module>api</module>
        <module>infraestructura</module>
    </modules>
</project>`,
    ],
    [
      'Parent POM',
      'Comparte configuración y versiones entre módulos.',
      'parent::Referencia al POM padre.|relativePath::Ruta al padre en el disco.|heredado::Hijos heredan plugins y properties.|Sobrescritura::Un hijo puede cambiar lo que necesite.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>dev.codequest</groupId>
        <artifactId>codequest-parent</artifactId>
        <version>1.0.0</version>
    </parent>
    <artifactId>codequest-api</artifactId>
</project>`,
    ],
    [
      'Versions plugin',
      'Actualiza versiones y revisa dependencias desactualizadas.',
      'versions:display-dependency-updates::Lista actualizaciones disponibles.|versions:set::Cambia la versión del proyecto.|versions:use-latest-releases::Actualiza a releases recientes.|Revisión::Actualiza con pruebas, no a ciegas.',
      `mvn versions:display-dependency-updates
mvn versions:display-plugin-updates
mvn versions:set -DnewVersion=2.0.0
mvn versions:commit`,
    ],
    [
      'Enforcer',
      'Impide builds con versiones de Java o Maven no soportadas.',
      'enforcer::Plugin que valida reglas.|requireJavaVersion::Fija la versión mínima o máxima de Java.|requireMavenVersion::Fija la versión de Maven.|fail::Si la regla no se cumple, la build se detiene.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-enforcer-plugin</artifactId>
                <version>3.4.1</version>
                <executions>
                    <execution>
                        <goals>
                            <goal>enforce</goal>
                        </goals>
                        <configuration>
                            <rules>
                                <requireJavaVersion>
                                    <version>[21,)</version>
                                </requireJavaVersion>
                            </rules>
                        </configuration>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>`,
    ],
    [
      'Assembly y shade',
      'Crea un jar con dependencias o un paquete distribuible.',
      'assembly::Empaqueta archivos y dependencias en un zip o tar.|shade::Genera un uber-jar con todas las clases.|Manifest::Declara la clase principal.|Cuidado::Los uber-jars pueden mezclar recursos y firmas.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-cli</artifactId>
    <version>1.0.0</version>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-shade-plugin</artifactId>
                <version>3.5.3</version>
                <executions>
                    <execution>
                        <phase>package</phase>
                        <goals>
                            <goal>shade</goal>
                        </goals>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>`,
    ],
    [
      'Install y deploy',
      'Publica artefactos en el repositorio local o en uno remoto.',
      'install::Copia el artefacto a ~/.m2 para otros proyectos locales.|deploy::Publica en un repositorio remoto.|distributionManagement::Configura la URL de publicación.|Credenciales::Se guardan en settings.xml, nunca en el pom.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <distributionManagement>
        <repository>
            <id>releases</id>
            <url>https://nexus.codequest.dev/repository/releases/</url>
        </repository>
    </distributionManagement>
</project>`,
    ],
    [
      'Repositorios privados',
      'Publica y consume artefactos internos con credenciales seguras.',
      'Nexus::Gestor de repositorios de uso común.|Artifactory::Alternativa con virtual repositories.|server::Credenciales en settings.xml.|snapshot::Repositorio separado para versiones en desarrollo.',
      `<?xml version="1.0" encoding="UTF-8"?>
<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0">
    <servers>
        <server>
            <id>releases</id>
            <username>deployer</username>
            <password>CAMBIAR_POR_SECRETO</password>
        </server>
    </servers>
</settings>`,
    ],
    [
      'Maven Wrapper',
      'Fija la versión de Maven y evita depender de la instalación local.',
      'mvnw::Script que descarga y usa la versión declarada.|maven-wrapper.properties::Fija distributionUrl.|CI::El wrapper garantiza la misma versión en todos los entornos.|Repositorio::Se versionan mvnw y .mvn.',
      `mvn wrapper:wrapper -Dmaven=3.9.9
./mvnw clean verify
./mvnw -version`,
    ],
    [
      'Builds reproducibles',
      'Fija versiones y fechas para obtener el mismo artefacto.',
      'Reproducible::Misma entrada produce el mismo hash.|Versiones fijas::Evita rangos y LATEST.|timestamp::project.build.outputTimestamp fija la fecha.|CI::Repite la build dos veces y compara.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <properties>
        <project.build.outputTimestamp>2026-01-01T00:00:00Z</project.build.outputTimestamp>
    </properties>
</project>`,
    ],
    [
      'Solución de problemas',
      'Diagnostica dependencias, plugins y fallos de compilación con comandos concretos.',
      'dependency:tree::Muestra el árbol de dependencias.|-X::Activa el modo debug.|clean::Elimina target y fuerza una build limpia.|help:effective-pom::Muestra el POM final tras herencia y perfiles.',
      `mvn clean
mvn dependency:tree
mvn help:effective-pom
mvn -X compile`,
    ],
    [
      'Proyecto final: build completa',
      'Integra compilación, pruebas, empaquetado y publicación en una build.',
      'Ciclo::clean verify package.|Calidad::Enforcer y compiler fijados.|Pruebas::Surefire y Failsafe separados.|Publicación::install o deploy con credenciales externas.',
      `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>dev.codequest</groupId>
    <artifactId>codequest-api</artifactId>
    <version>1.0.0</version>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.13.0</version>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>3.2.5</version>
            </plugin>
        </plugins>
    </build>
</project>`,
    ],
  ],
});
