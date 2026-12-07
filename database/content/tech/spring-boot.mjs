import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'spring-boot',
  language: 'springboot',
  name: 'Spring Boot',
  prefix: 'sb',
  fence: 'java',
  runner: 'validate',
  intro:
    'Spring Boot arranca un contenedor de Spring con configuración automática. Tú declaras componentes, el contenedor los crea y los conecta, y la aplicación queda lista para servir APIs sin montar el servidor a mano.',
  pitfalls: [
    'No pongas lógica de negocio en el controlador: delega en un servicio.',
    'Evita exponer entidades JPA directamente en la API; usa DTOs.',
    'Una anotación sin el import correcto no compila aunque parezca completa.',
    'Los perfiles de configuración deben contener solo diferencias, no duplicar todo.',
    'No mezcles validación de entrada con reglas de persistencia.',
    'Registra los errores con contexto y no devuelvas trazas internas al cliente.',
  ],
  modules: [
    [
      'Estructura de un proyecto Spring Boot',
      'Organiza el código en capas y arranca la aplicación desde una clase principal.',
      'Clase principal::Contiene el método main y delega en SpringApplication.run.|Paquetes::Controller, service, repository y dto separan responsabilidades.|application.properties::Concentra la configuración común del arranque.|Convención::Spring escanea el paquete de la clase principal y sus subpaquetes.',
      `package dev.codequest;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CodeQuestApplication {
    public static void main(String[] args) {
        SpringApplication.run(CodeQuestApplication.class, args);
    }
}`,
    ],
    [
      'La anotación SpringBootApplication',
      'Combina configuración automática, escaneo de componentes y configuración de Spring.',
      'Auto-configuración::Spring Boot decide beans según las dependencias del classpath.|Component scan::Busca clases con @Component, @Service, @Controller y @Repository.|Configuration::Permite declarar beans manuales con @Bean.|Exclusiones::Puedes desactivar una auto-configuración concreta si no la necesitas.',
      `package dev.codequest;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class CodeQuestApplication {
    @Bean
    public RelojMisiones relojMisiones() {
        return new RelojMisiones();
    }
}`,
    ],
    [
      'Inyección de dependencias',
      'Recibe colaboradores por constructor en lugar de crearlos dentro de la clase.',
      'Bean::Objeto gestionado por el contenedor de Spring.|Constructor injection::Declara las dependencias como parámetros y Spring las resuelve.|final::Marca la dependencia como inmutable y obligatoria.|Testabilidad::Puedes pasar un doble de prueba sin levantar el contenedor.',
      `package dev.codequest.service;

import org.springframework.stereotype.Service;

@Service
public class MisionService {
    private final MisionRepository repositorio;

    public MisionService(MisionRepository repositorio) {
        this.repositorio = repositorio;
    }
}`,
    ],
    [
      'Controladores REST',
      'Expón endpoints HTTP con @RestController y métodos que devuelven datos.',
      'RestController::Combina @Controller y @ResponseBody para serializar la respuesta.|GetMapping::Asocia una ruta y un verbo HTTP al método.|PathVariable::Toma un valor de la ruta y lo pasa como parámetro.|Respuesta::Un objeto devuelto se convierte automáticamente a JSON.',
      `package dev.codequest.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SaludController {
    @GetMapping("/salud")
    public String salud() {
        return "ok";
    }
}`,
    ],
    [
      'Rutas y parámetros',
      'Diseña URLs claras y recibe datos por ruta o query string.',
      'RequestMapping::Define un prefijo común para todos los métodos del controlador.|PathVariable::Captura segmentos como /misiones/7.|RequestParam::Lee parámetros opcionales como ?estado=activa.|Diseño REST::Los sustantivos describen recursos y los verbos HTTP describen acciones.',
      `package dev.codequest.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/misiones")
public class MisionController {
    @GetMapping("/{id}")
    public String detalle(@PathVariable Long id, @RequestParam(defaultValue = "es") String idioma) {
        return "Misión " + id + " en " + idioma;
    }
}`,
    ],
    [
      'RequestBody y ResponseEntity',
      'Recibe JSON y controla el código de estado y las cabeceras de la respuesta.',
      'RequestBody::Deserializa el cuerpo JSON al tipo del parámetro.|ResponseEntity::Permite devolver cuerpo, estado y cabeceras.|Created::201 es el estado correcto cuando creas un recurso.|BadRequest::400 indica que la entrada no es válida.',
      `package dev.codequest.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CrearMisionController {
    @PostMapping("/misiones")
    public ResponseEntity<MisionDto> crear(@RequestBody MisionDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }
}`,
    ],
    [
      'Servicios',
      'Coloca las reglas de negocio en clases @Service independientes del transporte HTTP.',
      'Service::Marca una clase como componente de la capa de negocio.|Transacción::El servicio decide qué operaciones forman una unidad de trabajo.|Reutilización::El mismo servicio puede usarse desde un controlador o una tarea programada.|Cohesión::Agrupa métodos que pertenecen al mismo caso de uso.',
      `package dev.codequest.service;

import org.springframework.stereotype.Service;

@Service
public class PuntuacionService {
    public int calcularNivel(int xp) {
        if (xp < 100) return 1;
        if (xp < 300) return 2;
        return 3;
    }
}`,
    ],
    [
      'Repositorios',
      'Accede a datos a través de interfaces de repositorio y no de SQL disperso.',
      'Repository::Spring Data genera la implementación a partir de la interfaz.|CrudRepository::Ofrece save, findById, findAll y delete.|Consulta derivada::findByEstado genera la consulta a partir del nombre.|Abstracción::El servicio no necesita saber si los datos vienen de JPA o de otra fuente.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.repository.CrudRepository;

public interface MisionRepository extends CrudRepository<Mision, Long> {
    List<Mision> findByEstado(String estado);
}`,
    ],
    [
      'Configuración externalizada',
      'Mueve puertos, URLs y credenciales fuera del código con properties o variables de entorno.',
      'application.properties::Archivo de configuración por defecto.|@Value::Inyecta un valor concreto en un componente.|@ConfigurationProperties::Agrupa varias propiedades en una clase tipada.|Entorno::Las variables de entorno sobrescriben los valores del archivo sin recompilar.',
      `# application.properties
server.port=8081
codequest.api.url=https://api.codequest.dev
codequest.api.timeout=5000
spring.datasource.url=jdbc:mysql://localhost:3306/codequest
spring.jpa.hibernate.ddl-auto=validate`,
    ],
    [
      'Perfiles',
      'Activa configuraciones distintas para desarrollo, pruebas y producción.',
      'Profile::Un conjunto de beans y propiedades que solo se activa en un entorno.|application-dev.properties::Propiedades específicas del perfil dev.|@Profile::Registra un bean solo cuando el perfil indicado está activo.|spring.profiles.active::Selecciona los perfiles al arrancar.',
      `# application-dev.properties
spring.datasource.url=jdbc:mysql://localhost:3306/codequest_dev
spring.jpa.show-sql=true
logging.level.dev.codequest=DEBUG
server.port=8080`,
    ],
    [
      'Validación de entrada',
      'Rechaza datos inválidos antes de que lleguen al servicio.',
      'Valid::Activa la validación de un cuerpo recibido con @RequestBody.|NotBlank::Exige texto no vacío ni compuesto solo por espacios.|Size::Limita la longitud mínima y máxima.|Valid::Si falla, Spring devuelve 400 y no ejecuta el método.',
      `package dev.codequest.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RegistroController {
    @PostMapping("/heroes")
    public String crear(@Valid @RequestBody HeroeDto dto) {
        return dto.nombre();
    }

    public record HeroeDto(@NotBlank @Size(max = 20) String nombre) { }
}`,
    ],
    [
      'Manejo global de errores',
      'Centraliza las respuestas de error con un controlador de excepciones.',
      'ControllerAdvice::Aplica manejadores a todos los controladores.|ExceptionHandler::Asocia un tipo de excepción con un método que construye la respuesta.|ProblemDetail::Formato estándar para describir un error HTTP.|No filtrar::Nunca devuelvas la traza completa al cliente.',
      `package dev.codequest.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ErrorController {
    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail datosInvalidos(IllegalArgumentException error) {
        ProblemDetail problema = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problema.setTitle("Datos inválidos");
        problema.setDetail(error.getMessage());
        return problema;
    }
}`,
    ],
    [
      'DTOs',
      'Separa el contrato de la API del modelo interno de persistencia.',
      'DTO::Objeto pequeño con solo los campos que el cliente necesita.|Entrada y salida::Puedes tener un DTO para crear y otro para responder.|Validación::Las restricciones viven en el DTO de entrada.|Evolución::Cambiar la API no obliga a cambiar la base de datos.',
      `package dev.codequest.web;

import java.time.LocalDate;

public record MisionResponse(
    Long id,
    String titulo,
    String estado,
    LocalDate fechaLimite
) { }`,
    ],
    [
      'Mapeo entre capas',
      'Convierte entidades y DTOs con métodos pequeños y explícitos.',
      'Mapper::Clase o método que traduce de un modelo a otro.|Explícito::Asignar campo por campo evita sorpresas cuando el modelo cambia.|MapStruct::Genera mappers en compilación si el proyecto crece.|Sin lógica::Un mapper no debe consultar la base de datos ni aplicar reglas de negocio.',
      `package dev.codequest.web;

public class MisionMapper {
    public static MisionResponse aRespuesta(Mision mision) {
        return new MisionResponse(
            mision.getId(),
            mision.getTitulo(),
            mision.getEstado(),
            mision.getFechaLimite()
        );
    }
}`,
    ],
    [
      'Actuator',
      'Expón información de salud y métricas para operar la aplicación.',
      'Actuator::Dependencia que añade endpoints de observabilidad.|health::Indica si la aplicación y sus dependencias responden.|info::Muestra metadatos de la build.|Exposición::Solo debes publicar los endpoints necesarios y protegerlos.',
      `# application.properties
management.endpoints.web.exposure.include=health,info
management.endpoint.health.show-details=when-authorized
info.app.name=CodeQuest API
info.app.version=1.0.0`,
    ],
    [
      'Pruebas de controladores',
      'Verifica rutas, estados y JSON sin levantar un servidor real.',
      'WebMvcTest::Carga solo la capa web y sus controladores.|MockMvc::Ejecuta peticiones HTTP simuladas.|MockBean::Sustituye una dependencia por un doble controlado.|JsonPath::Comprueba campos concretos de la respuesta.',
      `package dev.codequest.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SaludController.class)
class SaludControllerTest {
    @Autowired
    MockMvc mockMvc;

    @Test
    void respondeOk() throws Exception {
        mockMvc.perform(get("/salud")).andExpect(status().isOk());
    }
}`,
    ],
    [
      'Pruebas de integración',
      'Arranca el contexto completo y comprueba el flujo de extremo a extremo.',
      'SpringBootTest::Carga la aplicación real con sus beans.|Testcontainers::Levanta una base de datos efímera para pruebas.|Perfil de pruebas::Usa configuración aislada y datos desechables.|Limpieza::Cada prueba debe dejar el entorno como lo encontró.',
      `package dev.codequest;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class CodeQuestApplicationTest {
    @Test
    void cargaElContexto() {
    }
}`,
    ],
    [
      'Transacciones',
      'Agrupa varias operaciones de datos para que se confirmen o se reviertan juntas.',
      'Transactional::Envuelve el método en una transacción gestionada por Spring.|Rollback::Si una excepción no controlada sale del método, la transacción se revierte.|ReadOnly::Marca las consultas como solo lectura para optimizar.|Propagación::Define qué ocurre cuando un método transaccional llama a otro.',
      `package dev.codequest.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CompraService {
    @Transactional
    public void comprar(Long heroeId, Long itemId) {
        descontarMonedas(heroeId, itemId);
        registrarItem(heroeId, itemId);
    }
}`,
    ],
    [
      'Caché',
      'Evita repetir cálculos o consultas costosas con datos reutilizables.',
      'EnableCaching::Activa la infraestructura de caché.|Cacheable::Guarda el resultado de un método bajo una clave.|CacheEvict::Invalida una entrada cuando los datos cambian.|TTL::Define cuánto tiempo puede vivir un dato antes de refrescarse.',
      `package dev.codequest.service;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class RankingService {
    @Cacheable("ranking")
    public List<Heroe> topDiez() {
        return repositorio.findTop10ByOrderByXpDesc();
    }
}`,
    ],
    [
      'Tareas asíncronas',
      'Ejecuta trabajo pesado en segundo plano sin bloquear la petición HTTP.',
      'EnableAsync::Habilita la ejecución asíncrona con un pool de hilos.|Async::Marca un método para que se ejecute en otro hilo.|Future::Devuelve un resultado que puede completarse más tarde.|Errores::Un fallo en segundo plano necesita su propio registro y política de reintentos.',
      `package dev.codequest.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class CorreoService {
    @Async
    public void enviarBienvenida(String correo) {
        System.out.println("Enviando bienvenida a " + correo);
    }
}`,
    ],
    [
      'Tareas programadas',
      'Ejecuta mantenimiento o recordatorios con una expresión cron.',
      'EnableScheduling::Activa el planificador de Spring.|Scheduled::Declara cuándo se ejecuta un método.|cron::Los seis campos indican segundo, minuto, hora, día, mes y día de la semana.|Zona horaria::Fija la zona para que la tarea no cambie con el servidor.',
      `package dev.codequest.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class RecordatorioService {
    @Scheduled(cron = "0 0 9 * * MON-FRI", zone = "Europe/Madrid")
    public void recordarMisiones() {
        System.out.println("Recordatorio diario");
    }
}`,
    ],
    [
      'Cliente HTTP',
      'Consume otra API con timeouts y manejo de errores explícito.',
      'RestClient::Cliente moderno y fluido de Spring.|timeout::Nunca dejes una llamada externa sin límite de espera.|Retry::Reintenta solo errores transitorios y con un número máximo.|Circuit breaker::Corta las llamadas cuando el servicio externo falla repetidamente.',
      `package dev.codequest.client;

import java.time.Duration;
import org.springframework.web.client.RestClient;

public class TiendaClient {
    private final RestClient client = RestClient.builder()
        .baseUrl("https://api.tienda.dev")
        .build();

    public String estado() {
        return client.get().uri("/salud").retrieve().body(String.class);
    }
}`,
    ],
    [
      'Seguridad básica',
      'Protege los endpoints y deja la configuración detallada para la ruta de Spring Security.',
      'SecurityFilterChain::Define qué rutas son públicas y cuáles requieren autenticación.|csrf::Desactívalo solo en APIs stateless con token.|authorizeHttpRequests::Reglas de autorización por patrón de URL.|PasswordEncoder::Nunca guardes contraseñas en texto plano.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

public class SeguridadConfig {
    @Bean
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/salud").permitAll()
                .anyRequest().authenticated());
        return http.build();
    }
}`,
    ],
    [
      'Documentación OpenAPI',
      'Describe la API para que otros equipos puedan integrarse sin adivinar.',
      'OpenAPI::Contrato legible por humanos y por herramientas.|Swagger UI::Interfaz interactiva generada desde el contrato.|Operation::Describe propósito, respuestas y parámetros de un endpoint.|Versionado::Documenta los cambios incompatibles en una versión nueva.',
      `package dev.codequest.web;

import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SaludController {
    @Operation(summary = "Comprueba que la API responde")
    @GetMapping("/salud")
    public String salud() {
        return "ok";
    }
}`,
    ],
    [
      'Logging',
      'Registra eventos útiles con niveles y sin exponer datos sensibles.',
      'Logger::Usa un logger en lugar de System.out.|Niveles::DEBUG, INFO, WARN y ERROR indican gravedad.|Parámetros::Pasa valores al logger sin concatenar para mantener el rendimiento.|Datos sensibles::Nunca registres contraseñas ni tokens completos.',
      `package dev.codequest.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class MisionService {
    private static final Logger log = LoggerFactory.getLogger(MisionService.class);

    public void completar(Long id) {
        log.info("Misión completada {}", id);
    }
}`,
    ],
    [
      'Paginación',
      'Devuelve grandes colecciones en páginas con tamaño y orden controlados.',
      'Pageable::Spring construye la paginación desde page, size y sort.|Page::Incluye contenido, total de elementos y total de páginas.|PageRequest::Crea una petición de página concreta.|Límites::Impón un tamaño máximo para evitar consultas gigantes.',
      `package dev.codequest.web;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ListadoController {
    @GetMapping("/misiones")
    public Page<Mision> listar(@RequestParam(defaultValue = "0") int page) {
        return repositorio.findAll(PageRequest.of(page, 10));
    }
}`,
    ],
    [
      'Filtros e interceptores',
      'Añade comportamiento transversal antes o después de cada petición.',
      'Filter::Actúa en la cadena de servlets y puede leer el cuerpo o las cabeceras.|HandlerInterceptor::Se ejecuta alrededor del controlador.|OncePerRequestFilter::Garantiza una ejecución por petición.|Uso::Identificadores de traza, autenticación o métricas.',
      `package dev.codequest.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

public class TrazaFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws java.io.IOException, jakarta.servlet.ServletException {
        response.setHeader("X-Traza", "codequest");
        chain.doFilter(request, response);
    }
}`,
    ],
    [
      'CORS',
      'Permite que el frontend de otro origen consuma la API de forma controlada.',
      'CORS::Mecanismo del navegador para autorizar peticiones entre orígenes.|allowedOrigins::Nunca uses comodín con credenciales.|Preflight::El navegador pregunta con OPTIONS antes de la petición real.|Configuración::Centraliza las reglas en un WebMvcConfigurer.',
      `package dev.codequest.config;

import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:4200")
            .allowedMethods("GET", "POST", "PUT", "DELETE");
    }
}`,
    ],
    [
      'Empaquetado y despliegue',
      'Genera un artefacto ejecutable y define cómo se configura en cada entorno.',
      'Jar ejecutable::Spring Boot incluye el servidor y las dependencias en un solo archivo.|Perfil de producción::Activa solo la configuración necesaria y oculta detalles internos.|Variables de entorno::Inyecta secretos sin incluirlos en el repositorio.|Salud::Comprueba /actuator/health antes de enviar tráfico.',
      `# application-prod.properties
server.port=8080
spring.datasource.url=jdbc:mysql://db:3306/codequest
spring.datasource.username=codequest
spring.jpa.hibernate.ddl-auto=validate
management.endpoints.web.exposure.include=health
logging.level.root=INFO`,
    ],
    [
      'Proyecto final: API de misiones',
      'Integra controlador, servicio, repositorio, DTOs, validación y errores.',
      'Flujo::La petición entra por el controlador, se valida y se delega al servicio.|Persistencia::El repositorio guarda y recupera entidades.|Respuesta::El DTO evita exponer detalles internos.|Observabilidad::Registra cada operación importante con un identificador.',
      `package dev.codequest.web;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/misiones")
public class MisionController {
    private final MisionService service;

    public MisionController(MisionService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<MisionResponse> crear(@Valid @RequestBody MisionRequest request) {
        return ResponseEntity.ok(service.crear(request));
    }
}`,
    ],
  ],
});
