import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'spring-security',
  language: 'springsecurity',
  name: 'Spring Security',
  prefix: 'sec',
  fence: 'java',
  runner: 'validate',
  intro:
    'Spring Security protege cada petición con una cadena de filtros. Autenticar responde quién eres; autorizar responde qué puedes hacer. La configuración correcta es explícita, mínima y verificable con pruebas.',
  pitfalls: [
    'No confundas autenticación con autorización: son pasos distintos.',
    'Nunca guardes contraseñas con MD5 ni SHA-1; usa BCrypt o Argon2.',
    'Desactivar CSRF solo tiene sentido en APIs stateless con token.',
    'Un token JWT no se puede revocar por sí solo; planifica expiración y refresh.',
    'No devuelvas detalles internos en respuestas 401 o 403.',
    'Las reglas de autorización deben probarse con usuarios reales de cada rol.',
  ],
  modules: [
    [
      'Autenticación y autorización',
      'Distingue quién es el usuario de qué permisos tiene.',
      'Autenticación::Comprueba la identidad con credenciales o un token.|Autorización::Decide si la identidad puede ejecutar una acción.|Principal::Representa al usuario autenticado dentro de la petición.|Authority::Permiso o rol asociado al principal.',
      `package dev.codequest.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public class UsuarioActual {
    public String nombre() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getName();
    }
}`,
    ],
    [
      'Dependencia y arranque',
      'Añade Spring Security y entiende por qué todas las rutas quedan protegidas.',
      'Starter::spring-boot-starter-security activa filtros y configuración por defecto.|Contraseña generada::Al arrancar sin usuarios, Spring imprime una contraseña temporal.|Filtros::Cada petición pasa por una cadena de filtros antes del controlador.|Configuración::Una clase SecurityFilterChain reemplaza el comportamiento por defecto.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SeguridadConfig {
    @Bean
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        return http.build();
    }
}`,
    ],
    [
      'SecurityFilterChain',
      'Declara qué rutas son públicas, cuáles requieren login y cuáles un rol.',
      'HttpSecurity::Constructor fluido de la configuración web.|authorizeHttpRequests::Empieza la lista ordenada de reglas.|permitAll::Permite el acceso sin autenticación.|anyRequest::Regla final que cubre todo lo no listado.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SeguridadConfig {
    @Bean
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/salud", "/auth/**").permitAll()
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated());
        return http.build();
    }
}`,
    ],
    [
      'Usuarios en memoria',
      'Crea usuarios de prueba con roles para desarrollo y tests.',
      'InMemoryUserDetailsManager::Guarda usuarios en memoria sin base de datos.|User::Builder construye un usuario con nombre, contraseña y roles.|roles::Añade el prefijo ROLE_ de forma automática.|Solo desarrollo::Los usuarios en memoria se pierden al reiniciar.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

public class UsuariosConfig {
    @Bean
    public UserDetailsService usuarios() {
        return new InMemoryUserDetailsManager(
            User.withUsername("nova").password("{noop}demo1234").roles("HEROE").build(),
            User.withUsername("admin").password("{noop}admin1234").roles("ADMIN").build()
        );
    }
}`,
    ],
    [
      'PasswordEncoder',
      'Hashea contraseñas con un algoritmo lento y sal aleatoria.',
      'BCryptPasswordEncoder::Genera hashes con sal y costo configurable.|encode::Convierte una contraseña en hash antes de guardarla.|matches::Compara una contraseña en claro con el hash almacenado.|Costo::Sube el costo si el hardware lo permite, sin volver lento el login.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

public class PasswordConfig {
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
}`,
    ],
    [
      'UserDetailsService',
      'Carga usuarios reales desde la base de datos para autenticarlos.',
      'UserDetailsService::Contrato que devuelve un usuario por su nombre.|UserDetails::Expone nombre, contraseña, authorities y estado de la cuenta.|UsernameNotFoundException::Se lanza cuando el usuario no existe.|Adaptación::Convierte tu entidad de usuario al modelo de Spring Security.',
      `package dev.codequest.security;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

public class UsuarioDetailsService implements UserDetailsService {
    private final UsuarioRepository repositorio;

    public UsuarioDetailsService(UsuarioRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        Usuario usuario = repositorio.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
        return User.withUsername(usuario.getUsername())
            .password(usuario.getPasswordHash())
            .roles(usuario.getRol())
            .build();
    }
}`,
    ],
    [
      'Estructura de un JWT',
      'Entiende las tres partes de un token y qué información nunca debe llevar.',
      'Header::Indica el algoritmo y el tipo de token.|Payload::Lleva claims como sub, exp y roles; no está cifrado.|Signature::Permite verificar que el emisor conoce la clave.|Secreto::Nunca incluyas contraseñas ni datos sensibles en el payload.',
      `package dev.codequest.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import java.util.Date;

public class TokenFactory {
    public String crear(String usuario, String secreto) {
        return Jwts.builder()
            .setSubject(usuario)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + 3_600_000))
            .signWith(SignatureAlgorithm.HS256, secreto)
            .compact();
    }
}`,
    ],
    [
      'Filtro JWT',
      'Lee el token de la cabecera Authorization y autentica la petición.',
      'OncePerRequestFilter::Se ejecuta una vez por petición.|Bearer::Formato estándar de la cabecera Authorization.|SecurityContext::Guarda la autenticación durante la petición.|Sin token::Si falta o es inválido, la cadena continúa sin autenticar.',
      `package dev.codequest.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

public class JwtFilter extends OncePerRequestFilter {
    private final JwtService jwtService;

    public JwtFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws java.io.IOException, jakarta.servlet.ServletException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            jwtService.autenticar(header.substring(7));
        }
        chain.doFilter(request, response);
    }
}`,
    ],
    [
      'Endpoint de login',
      'Valida credenciales y devuelve un token con expiración.',
      'AuthenticationManager::Coordina la autenticación con los proveedores.|UsernamePasswordAuthenticationToken::Transporta las credenciales de entrada.|BadCredentialsException::Indica credenciales incorrectas sin revelar cuál falló.|Respuesta::Devuelve el token y los datos mínimos del usuario.',
      `package dev.codequest.web;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LoginController {
    private final AuthenticationManager manager;
    private final JwtService jwtService;

    public LoginController(AuthenticationManager manager, JwtService jwtService) {
        this.manager = manager;
        this.jwtService = jwtService;
    }

    @PostMapping("/auth/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        manager.authenticate(new UsernamePasswordAuthenticationToken(request.usuario(), request.clave()));
        return new LoginResponse(jwtService.crear(request.usuario()));
    }
}`,
    ],
    [
      'Autorización por roles',
      'Restringe rutas según el rol del usuario autenticado.',
      'hasRole::Exige un rol concreto y añade el prefijo ROLE_.|hasAnyRole::Acepta cualquiera de varios roles.|Precedencia::Las reglas se evalúan en orden; coloca primero las más específicas.|Denegación::Si ninguna regla coincide, la petición no pasa.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

public class AutorizacionConfig {
    @Bean
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .requestMatchers("/misiones/**").hasAnyRole("HEROE", "ADMIN")
            .anyRequest().authenticated());
        return http.build();
    }
}`,
    ],
    [
      'Seguridad en métodos',
      'Protege servicios individuales con anotaciones además de las rutas.',
      'EnableMethodSecurity::Activa la seguridad en métodos.|PreAuthorize::Evalúa una expresión antes de ejecutar el método.|PostAuthorize::Comprueba el resultado después de ejecutar.|Defensa en profundidad::No dependas solo del filtro de rutas.',
      `package dev.codequest.service;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

@Service
public class AdminService {
    @PreAuthorize("hasRole('ADMIN')")
    public void borrarTodo() {
        System.out.println("Operación de administrador");
    }
}`,
    ],
    [
      'CSRF',
      'Entiende cuándo el token CSRF protege y cuándo una API stateless no lo necesita.',
      'CSRF::Ataque que aprovecha la sesión del navegador para enviar peticiones no deseadas.|Cookie de sesión::El navegador la envía automáticamente, por eso el ataque funciona.|Token CSRF::Valor impredecible que el formulario debe incluir.|API stateless::Con Authorization Bearer y sin cookies se puede desactivar.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

public class CsrfConfig {
    @Bean
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated());
        return http.build();
    }
}`,
    ],
    [
      'CORS seguro',
      'Autoriza solo los orígenes del frontend y los métodos necesarios.',
      'CorsConfigurationSource::Define reglas por ruta.|allowedOrigins::Lista explícita de orígenes permitidos.|allowedMethods::Limita los verbos que el navegador puede usar.|credentials::Si se envían cookies, el comodín de origen no es válido.',
      `package dev.codequest.config;

import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

public class CorsSeguroConfig {
    @Bean
    public CorsConfigurationSource cors() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("https://codequest.dev"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }
}`,
    ],
    [
      'Sesiones stateless',
      'Configura Spring Security para no crear sesión HTTP y confiar en el token.',
      'SessionCreationPolicy::STATELESS evita cookies de sesión.|SecurityContextRepository::NullSecurityContextRepository no guarda contexto.|Escalado::Cualquier instancia puede atender la petición sin compartir sesión.|Logout::El cliente descarta el token; el servidor puede mantener una lista de revocación.',
      `package dev.codequest.config;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

public class StatelessConfig {
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        http.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
        return http.build();
    }
}`,
    ],
    [
      'OAuth2 login',
      'Delega la autenticación en un proveedor externo como Google o GitHub.',
      'OAuth2::Protocolo de autorización delegada.|ClientRegistration::Datos del cliente ante el proveedor.|oauth2Login::Configura el flujo de login externo.|Scope::Permisos concretos que el usuario concede.',
      `# application.properties
spring.security.oauth2.client.registration.github.client-id=MI_CLIENT_ID
spring.security.oauth2.client.registration.github.client-secret=MI_SECRETO
spring.security.oauth2.client.registration.github.scope=read:user
spring.security.oauth2.client.registration.github.redirect-uri={baseUrl}/login/oauth2/code/{registrationId}`,
    ],
    [
      'Resource Server',
      'Valida tokens emitidos por un servidor de autorización externo.',
      'ResourceServer::Configura la aplicación como consumidora de tokens.|JwtDecoder::Verifica firma, emisor y expiración.|jwt::Habilita la autenticación con Bearer JWT.|Issuer::Comprueba que el token viene del emisor esperado.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

public class ResourceServerConfig {
    @Bean
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        http.oauth2ResourceServer(oauth -> oauth.jwt(jwt -> { }))
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated());
        return http.build();
    }
}`,
    ],
    [
      'Claims y authorities',
      'Convierte claims del token en permisos que Spring Security entiende.',
      'Claims::Pares clave-valor del payload del JWT.|JwtAuthenticationConverter::Traduce claims a authorities.|GrantedAuthority::Permiso concreto que consulta la autorización.|Prefijo::Los roles suelen llevar ROLE_ para usar hasRole.',
      `package dev.codequest.security;

import java.util.List;
import java.util.stream.Collectors;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;

public class RolesConverter implements Converter<Jwt, List<SimpleGrantedAuthority>> {
    @Override
    public List<SimpleGrantedAuthority> convert(Jwt jwt) {
        List<String> roles = jwt.getClaimAsStringList("roles");
        return roles.stream().map(rol -> new SimpleGrantedAuthority("ROLE_" + rol)).collect(Collectors.toList());
    }
}`,
    ],
    [
      'Refresh tokens',
      'Renueva el acceso sin pedir la contraseña otra vez y limita el daño de un robo.',
      'Access token::Vida corta y se envía en cada petición.|Refresh token::Vida larga y se guarda de forma segura.|Rotación::Cada refresh emite uno nuevo e invalida el anterior.|Revocación::Guarda un identificador para poder anular la sesión.',
      `package dev.codequest.security;

import java.time.Instant;

public class TokenPair {
    public final String access;
    public final String refresh;
    public final Instant expira;

    public TokenPair(String access, String refresh, Instant expira) {
        this.access = access;
        this.refresh = refresh;
        this.expira = expira;
    }
}`,
    ],
    [
      'Logout',
      'Cierra la sesión del cliente y, si aplica, revoca el token.',
      'Cliente::Elimina el token del almacenamiento seguro.|Servidor::Un JWT stateless no se puede borrar; usa una lista de revocación si es necesario.|Cookies::Si usas cookies, invalida la sesión y borra la cookie.|Respuesta::Devuelve 204 aunque el token ya no exista.',
      `package dev.codequest.web;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LogoutController {
    @PostMapping("/auth/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }
}`,
    ],
    [
      'Límites de peticiones',
      'Frena ataques de fuerza bruta y abuso con límites por usuario o IP.',
      'Rate limit::Número máximo de peticiones en una ventana de tiempo.|Bucket4j::Biblioteca para limitar por clave.|Filtro::Aplica el límite antes de llegar al controlador.|Respuesta::Devuelve 429 con Retry-After.',
      `package dev.codequest.security;

import io.github.bucket4j.Bucket;
import java.time.Duration;

public class LimiteLogin {
    private final Bucket bucket = Bucket.builder()
        .addLimit(limit -> limit.capacity(5).refillGreedy(5, Duration.ofMinutes(1)))
        .build();

    public boolean permitir() {
        return bucket.tryConsume(1);
    }
}`,
    ],
    [
      'Auditoría de seguridad',
      'Registra inicios de sesión, fallos y cambios sensibles sin guardar secretos.',
      'Evento::Acción relevante que merece un registro.|Actor::Usuario o IP que realizó la acción.|Resultado::Éxito o fallo con un motivo estable.|Retención::Define cuánto tiempo se conservan los registros.',
      `package dev.codequest.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AbstractAuthenticationFailureEvent;

public class AuditoriaSeguridad {
    private static final Logger log = LoggerFactory.getLogger(AuditoriaSeguridad.class);

    @EventListener
    public void fallo(AbstractAuthenticationFailureEvent event) {
        log.warn("Login fallido para {}", event.getAuthentication().getName());
    }
}`,
    ],
    [
      'Respuestas 401 y 403',
      'Devuelve el estado correcto y un cuerpo útil sin revelar información interna.',
      '401 Unauthorized::Falta autenticación o el token no es válido.|403 Forbidden::El usuario está autenticado pero no tiene permiso.|AuthenticationEntryPoint::Construye la respuesta 401.|AccessDeniedHandler::Construye la respuesta 403.',
      `package dev.codequest.security;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;

public class EntradaNoAutenticada implements AuthenticationEntryPoint {
    @Override
    public void commence(jakarta.servlet.http.HttpServletRequest request, HttpServletResponse response,
            AuthenticationException error) throws java.io.IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.getWriter().write("{\\"error\\":\\"No autenticado\\"}");
    }
}`,
    ],
    [
      'Pruebas de seguridad',
      'Comprueba que cada rol recibe el estado HTTP esperado.',
      'MockMvc::Permite simular peticiones con autenticación.|with(user(...))::Inyecta un usuario de prueba.|status().isForbidden::Verifica que la autorización se aplica.|Cobertura::Prueba al menos un caso permitido y uno denegado por ruta.',
      `package dev.codequest.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdminController.class)
class AdminControllerTest {
    @Autowired
    MockMvc mockMvc;

    @Test
    void heroeNoPuedeEntrar() throws Exception {
        mockMvc.perform(get("/admin").with(SecurityMockMvcRequestPostProcessors.user("nova").roles("HEROE")))
            .andExpect(status().isForbidden());
    }
}`,
    ],
    [
      'Recuperación de contraseña',
      'Diseña un flujo de reset que no revele si un correo existe.',
      'Token de reset::Valor aleatorio de un solo uso con caducidad.|Respuesta neutra::Siempre responde lo mismo exista o no la cuenta.|Caducidad::El enlace debe expirar en minutos u horas.|Invalidación::Al cambiar la contraseña, invalida tokens y sesiones previas.',
      `package dev.codequest.security;

import java.time.Instant;
import java.util.UUID;

public class ResetToken {
    public final String valor = UUID.randomUUID().toString();
    public final Instant expira = Instant.now().plusSeconds(1800);
    public boolean vigente() {
        return Instant.now().isBefore(expira);
    }
}`,
    ],
    [
      'Multi-tenant',
      'Aísla los datos de cada organización y evita fugas entre inquilinos.',
      'Tenant::Organización o espacio con datos separados.|Filtro::Toda consulta debe incluir el identificador del tenant.|Autorización::Comprueba que el recurso pertenece al tenant del usuario.|Pruebas::Incluye un caso que intente leer datos de otro tenant.',
      `package dev.codequest.security;

public class TenantContext {
    private static final ThreadLocal<String> ACTUAL = new ThreadLocal<>();

    public static void set(String tenant) {
        ACTUAL.set(tenant);
    }

    public static String get() {
        return ACTUAL.get();
    }

    public static void clear() {
        ACTUAL.remove();
    }
}`,
    ],
    [
      'Keycloak y proveedores',
      'Integra un servidor de identidad externo sin duplicar usuarios.',
      'Realm::Espacio aislado con usuarios, roles y clientes.|Client::Aplicación registrada que solicita tokens.|Role mapping::Asigna roles del proveedor a authorities locales.|Sincronización::Decide qué datos guardas localmente y cuáles consultas al proveedor.',
      `# application.properties
spring.security.oauth2.client.provider.keycloak.issuer-uri=http://localhost:8080/realms/codequest
spring.security.oauth2.client.registration.keycloak.client-id=codequest-api
spring.security.oauth2.client.registration.keycloak.client-secret=MI_SECRETO
spring.security.oauth2.client.registration.keycloak.scope=openid,profile,email`,
    ],
    [
      'Cabeceras de seguridad',
      'Añade cabeceras que reducen el impacto de XSS, sniffing y clickjacking.',
      'Content-Security-Policy::Limita los orígenes de scripts y estilos.|X-Content-Type-Options::Evita que el navegador adivine el tipo.|Strict-Transport-Security::Obliga a usar HTTPS.|Frame-Options::Bloquea el uso de la página dentro de un iframe ajeno.',
      `package dev.codequest.config;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

public class CabecerasConfig {
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        http.headers(headers -> headers
            .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'self'"))
            .frameOptions(frame -> frame.deny()));
        return http.build();
    }
}`,
    ],
    [
      'Secretos y rotación',
      'Mantén las claves fuera del repositorio y prepárate para cambiarlas.',
      'Variable de entorno::Inyecta el secreto en tiempo de ejecución.|Vault::Servicio que entrega secretos con control de acceso.|Rotación::Cambia la clave sin invalidar a todos los usuarios a la vez.|Doble clave::Acepta la anterior durante una ventana de transición.',
      `# application.properties
codequest.jwt.secret=\${CQ_JWT_SECRET}
codequest.jwt.issuer=codequest-api
codequest.jwt.expiration-minutes=30
codequest.jwt.refresh-days=7`,
    ],
    [
      'Buenas prácticas OWASP',
      'Aplica defensas conocidas contra las vulnerabilidades más comunes.',
      'Validación::Comprueba toda entrada en el servidor.|Codificación::Escapa la salida según el contexto.|Mínimo privilegio::Concede solo los permisos necesarios.|Dependencias::Actualiza librerías con vulnerabilidades conocidas.',
      `package dev.codequest.security;

import org.springframework.security.access.prepost.PreAuthorize;

public class BorradoService {
    @PreAuthorize("hasRole('ADMIN')")
    public void borrarUsuario(Long id) {
        System.out.println("Borrado auditado del usuario " + id);
    }
}`,
    ],
    [
      'Proyecto final: API segura',
      'Une login, JWT, roles, validación y pruebas en una API protegida.',
      'Flujo::Login emite token, el filtro lo valida y la autorización decide.|Roles::HEROE accede a sus misiones y ADMIN al panel.|Errores::401 para token ausente y 403 para rol insuficiente.|Pruebas::Cubre el camino feliz y al menos un acceso denegado.',
      `package dev.codequest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

public class ApiSeguraConfig {
    @Bean
    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/auth/**", "/salud").permitAll()
                .requestMatchers("/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated());
        return http.build();
    }
}`,
    ],
  ],
});
