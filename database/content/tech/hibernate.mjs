import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'hibernate',
  language: 'hibernate',
  name: 'Hibernate',
  prefix: 'hib',
  fence: 'java',
  runner: 'validate',
  intro:
    'Hibernate implementa JPA y añade un motor propio: sesiones, cachés, generación de SQL y herramientas de rendimiento. Conocerlo evita consultas duplicadas, actualizaciones inesperadas y problemas de carga de relaciones.',
  pitfalls: [
    'Una entidad managed se sincroniza al hacer flush aunque no llames a update.',
    'La caché de segundo nivel debe invalidarse con cuidado al cambiar datos.',
    'EAGER en muchas relaciones multiplica las consultas y el tamaño del grafo.',
    'Los equals basados en el id generado fallan antes de persistir.',
    'No mezcles SQL nativo con nombres de tabla que Hibernate cambia.',
    'Mide con estadísticas antes de optimizar una consulta.',
  ],
  modules: [
    [
      'Arquitectura de Hibernate',
      'Entiende SessionFactory, Session y el contexto de persistencia.',
      'SessionFactory::Objeto pesado y compartido que conoce los mapeos.|Session::Unidad de trabajo ligera por petición o transacción.|Persistence context::Caché de primer nivel con las entidades gestionadas.|Dialect::Traduce el SQL al motor de base de datos configurado.',
      `package dev.codequest.config;

import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

public class HibernateBootstrap {
    public SessionFactory crear() {
        return new Configuration()
            .configure("hibernate.cfg.xml")
            .buildSessionFactory();
    }
}`,
    ],
    [
      'Configuración',
      'Declara conexión, dialecto y opciones de Hibernate de forma explícita.',
      'hibernate.dialect::Indica el motor para generar SQL correcto.|hbm2ddl.auto::Controla la creación del esquema; en producción usa validate.|show_sql::Muestra el SQL generado durante el desarrollo.|Connection provider::Gestiona el pool de conexiones.',
      `# hibernate.properties
hibernate.dialect=org.hibernate.dialect.MySQLDialect
hibernate.connection.url=jdbc:mysql://localhost:3306/codequest
hibernate.connection.username=codequest
hibernate.hbm2ddl.auto=validate
hibernate.show_sql=true`,
    ],
    [
      'Mapeo con anotaciones',
      'Marca entidades, tablas y columnas con metadatos de JPA.',
      'Entity::Declara la clase persistente.|Table::Cambia el nombre de la tabla.|Column::Ajusta nombre y restricciones.|Transient::Excluye un campo de la persistencia.',
      `package dev.codequest.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

@Entity
@Table(name = "heroes")
public class Heroe {
    @Id
    private Long id;

    @Column(name = "nombre_heroe", nullable = false, length = 40)
    private String nombre;

    @Transient
    private boolean seleccionado;
}`,
    ],
    [
      'Mapeo XML',
      'Reconoce el mapeo clásico con hbm.xml y cuándo aparece en proyectos antiguos.',
      'hbm.xml::Archivo que declara clases, ids y propiedades.|resource::Se registra en la configuración de Hibernate.|Anotaciones vs XML::Las anotaciones son lo habitual; XML sigue presente en sistemas legacy.|Migración::Puedes convivir con ambos mientras migras.',
      `<?xml version="1.0"?>
<!DOCTYPE hibernate-mapping PUBLIC
    "-//Hibernate/Hibernate Mapping DTD 3.0//EN"
    "http://www.hibernate.org/dtd/hibernate-mapping-3.0.dtd">
<hibernate-mapping>
    <class name="dev.codequest.domain.Heroe" table="heroes">
        <id name="id" column="id" />
        <property name="nombre" column="nombre_heroe" />
    </class>
</hibernate-mapping>`,
    ],
    [
      'Estados de una entidad',
      'Distingue transient, persistent, detached y removed.',
      'Transient::Objeto nuevo sin identificar por Hibernate.|Persistent::Objeto asociado a la sesión y sincronizado.|Detached::Objeto que fue persistente pero perdió la sesión.|Removed::Objeto marcado para borrar en el próximo flush.',
      `package dev.codequest.service;

import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.Transaction;

public class GuardarHeroe {
    private final SessionFactory factory;

    public GuardarHeroe(SessionFactory factory) {
        this.factory = factory;
    }

    public void guardar(Heroe heroe) {
        try (Session session = factory.openSession()) {
            Transaction tx = session.beginTransaction();
            session.persist(heroe);
            tx.commit();
        }
    }
}`,
    ],
    [
      'Dirty checking',
      'Hibernate detecta cambios en entidades gestionadas y genera el UPDATE.',
      'Snapshot::Al cargar una entidad Hibernate guarda una copia de sus valores.|Flush::Compara el estado actual con la copia y genera cambios.|Update automático::No necesitas llamar a update para entidades managed.|Detached::Un objeto fuera de sesión no se sincroniza solo.',
      `package dev.codequest.service;

import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.Transaction;

public class SubirNivel {
    private final SessionFactory factory;

    public SubirNivel(SessionFactory factory) {
        this.factory = factory;
    }

    public void subir(Long id) {
        try (Session session = factory.openSession()) {
            Transaction tx = session.beginTransaction();
            Heroe heroe = session.get(Heroe.class, id);
            heroe.setNivel(heroe.getNivel() + 1);
            tx.commit();
        }
    }
}`,
    ],
    [
      'Flush y clear',
      'Controla cuándo se sincroniza la sesión y cuándo se limpia la caché.',
      'flush::Ejecuta el SQL pendiente sin cerrar la transacción.|clear::Desasocia todas las entidades de la sesión.|FlushMode::Decide si el flush ocurre automáticamente o solo al confirmar.|Uso::Los procesos por lotes necesitan flush y clear periódicos.',
      `package dev.codequest.service;

import org.hibernate.Session;
import org.hibernate.SessionFactory;

public class LoteService {
    private final SessionFactory factory;

    public LoteService(SessionFactory factory) {
        this.factory = factory;
    }

    public void procesar(Session session) {
        for (int i = 0; i < 1000; i++) {
            session.persist(new Mision("Mision " + i));
            if (i % 50 == 0) {
                session.flush();
                session.clear();
            }
        }
    }
}`,
    ],
    [
      'Caché de primer nivel',
      'Reutiliza entidades dentro de la misma sesión y entiende su alcance.',
      'First-level cache::Siempre activa y ligada a la Session.|Identidad::Dos get del mismo id devuelven la misma instancia.|Aislamiento::Otra sesión no comparte esta caché.|Memoria::Una sesión muy larga acumula entidades y consume memoria.',
      `package dev.codequest.service;

import org.hibernate.Session;

public class PrimeraCache {
    public boolean mismaInstancia(Session session, Long id) {
        Heroe primero = session.get(Heroe.class, id);
        Heroe segundo = session.get(Heroe.class, id);
        return primero == segundo;
    }
}`,
    ],
    [
      'Caché de segundo nivel',
      'Comparte datos entre sesiones con un proveedor de caché configurado.',
      'Second-level cache::Compartida entre sesiones de la misma SessionFactory.|CacheConcurrencyStrategy::Define lectura y escritura segura.|Región::Cada entidad puede vivir en una región distinta.|Invalidación::Los cambios deben invalidar las entradas afectadas.',
      `# hibernate.properties
hibernate.cache.use_second_level_cache=true
hibernate.cache.region.factory_class=org.hibernate.cache.jcache.JCacheRegionFactory
hibernate.javax.cache.provider=org.ehcache.jsr107.EhcacheCachingProvider
hibernate.cache.use_query_cache=true`,
    ],
    [
      'Carga lazy',
      'Aplaza la consulta de una relación hasta que realmente se usa.',
      'Proxy::Hibernate crea un sustituto de la entidad relacionada.|LazyInitializationException::Aparece si accedes fuera de la sesión.|Open Session in View::Mantiene la sesión abierta durante la vista, con costes.|Fetch join::Evita el problema cuando sabes que necesitarás la relación.',
      `package dev.codequest.repository;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MisionRepository extends JpaRepository<Mision, Long> {
    Mision findByTitulo(String titulo);
}`,
    ],
    [
      'Estrategias de fetching',
      'Elige entre join fetch, select, subselect y batch para cada relación.',
      'FetchMode.JOIN::Trae la relación en la misma consulta.|FetchMode.SELECT::Hace una consulta adicional por relación.|FetchMode.SUBSELECT::Reutiliza una subconsulta para toda la colección.|Batch::Agrupa varias cargas en una sola consulta.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.List;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;

@Entity
public class Heroe {
    @Id
    private Long id;

    @OneToMany(fetch = FetchType.LAZY)
    @Fetch(FetchMode.SUBSELECT)
    private List<Mision> misiones;
}`,
    ],
    [
      'HQL',
      'Consulta entidades con Hibernate Query Language y sus funciones.',
      'HQL::Lenguaje de consulta orientado a objetos.|from::Selecciona una entidad y un alias.|where::Filtra usando propiedades, no columnas.|join fetch::Carga relaciones en la misma consulta.',
      `package dev.codequest.repository;

import java.util.List;
import org.hibernate.Session;
import org.hibernate.query.Query;

public class HqlMisiones {
    public List<Mision> activas(Session session) {
        Query<Mision> query = session.createQuery(
            "from Mision m where m.estado = :estado order by m.titulo", Mision.class);
        query.setParameter("estado", "ACTIVA");
        return query.list();
    }
}`,
    ],
    [
      'Criteria API',
      'Construye consultas tipadas y dinámicas sin concatenar texto.',
      'CriteriaBuilder::Fábrica de predicados y expresiones.|CriteriaQuery::Define la consulta y su resultado.|root::Representa la entidad consultada.|Predicados::Se combinan con and, or y not.',
      `package dev.codequest.repository;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;
import org.hibernate.Session;

public class CriteriaMisiones {
    public void consultar(Session session) {
        CriteriaBuilder cb = session.getCriteriaBuilder();
        CriteriaQuery<Mision> cq = cb.createQuery(Mision.class);
        Root<Mision> root = cq.from(Mision.class);
        cq.select(root).where(cb.equal(root.get("estado"), "ACTIVA"));
        session.createQuery(cq).getResultList();
    }
}`,
    ],
    [
      'Consultas nativas',
      'Ejecuta SQL del motor y mapea el resultado con seguridad.',
      'Native query::SQL específico de la base de datos.|addScalar::Declara el tipo de cada columna.|addEntity::Mapea filas completas a una entidad.|Riesgo::El SQL debe revisarse al cambiar de motor.',
      `package dev.codequest.repository;

import java.util.List;
import org.hibernate.Session;

public class SqlNativo {
    public List<Object[]> ranking(Session session) {
        return session.createNativeQuery(
            "select nombre_heroe, xp_total from heroes order by xp_total desc", Object[].class)
            .setMaxResults(10)
            .list();
    }
}`,
    ],
    [
      'Interceptores y eventos',
      'Añade comportamiento transversal en el ciclo de vida de las entidades.',
      'Interceptor::Puede inspeccionar o modificar operaciones antes de persistir.|EventListener::Escucha eventos como pre-insert o post-update.|Auditoría::Útil para rellenar campos comunes.|Cuidado::No ejecutes consultas pesadas dentro del evento.',
      `package dev.codequest.audit;

import org.hibernate.Interceptor;
import org.hibernate.type.Type;

public class AuditorInterceptor implements Interceptor {
    @Override
    public boolean onSave(Object entity, Object id, Object[] state, String[] propertyNames, Type[] types) {
        return false;
    }
}`,
    ],
    [
      'Envers',
      'Versiona entidades y consulta su historial de cambios.',
      'Audited::Marca una entidad para guardar versiones.|Revision::Cada cambio crea una revisión con fecha.|Query::Puedes consultar el estado de una entidad en una revisión.|Uso::Auditoría funcional y trazabilidad.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import org.hibernate.envers.Audited;

@Entity
@Audited
public class Mision {
    @Id
    private Long id;
    private String titulo;
}`,
    ],
    [
      'Estadísticas',
      'Mide consultas, tiempos y aciertos de caché antes de optimizar.',
      'Statistics::Recolecta métricas internas de Hibernate.|generate_statistics::Activa la recolección.|Query count::Número de consultas ejecutadas.|Cache hit ratio::Indica si la caché está ayudando.',
      `# hibernate.properties
hibernate.generate_statistics=true
hibernate.session.events.log=true
hibernate.cache.use_second_level_cache=true
hibernate.cache.region.factory_class=org.hibernate.cache.jcache.JCacheRegionFactory`,
    ],
    [
      'Procesamiento por lotes',
      'Inserta o actualiza miles de filas sin saturar memoria ni red.',
      'JDBC batch::Agrupa sentencias en un solo viaje.|batch_size::Número de sentencias por lote.|flush y clear::Liberan la sesión cada cierto número de filas.|Orden::Los inserts por lotes suelen ser más rápidos que los updates mezclados.',
      `# hibernate.properties
hibernate.jdbc.batch_size=50
hibernate.order_inserts=true
hibernate.order_updates=true
hibernate.jdbc.batch_versioned_data=true`,
    ],
    [
      'Pool de conexiones',
      'Configura un pool real en lugar de abrir conexiones por petición.',
      'HikariCP::Pool recomendado por Spring Boot.|maximumPoolSize::Número máximo de conexiones simultáneas.|connectionTimeout::Tiempo máximo de espera por una conexión.|Salud::Vigila conexiones agotadas y consultas lentas.',
      `# application.properties
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.minimum-idle=2
spring.datasource.hikari.connection-timeout=30000
spring.datasource.hikari.idle-timeout=600000`,
    ],
    [
      'Dialecto y SQL generado',
      'Ajusta Hibernate al motor real y revisa el SQL que produce.',
      'Dialect::Conoce funciones y sintaxis del motor.|show_sql::Imprime el SQL en desarrollo.|format_sql::Lo hace legible.|Producción::Registra SQL lento con un umbral, no todo.',
      `# application.properties
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.session.events.log.LOG_QUERIES_SLOWER_THAN_MS=500`,
    ],
    [
      'Generación de esquema',
      'Elige entre crear, actualizar o validar el esquema al arrancar.',
      'create-drop::Borra y crea al terminar; solo para pruebas.|update::Añade cambios sin borrar datos; útil en desarrollo.|validate::Comprueba que el esquema coincide; recomendado en producción.|Migraciones::Flyway o Liquibase son la fuente de verdad en producción.',
      `# application.properties
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.properties.hibernate.hbm2ddl.auto=validate
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration`,
    ],
    [
      'Validación de beans',
      'Valida entidades antes de que Hibernate las guarde.',
      'Bean Validation::Anotaciones como NotNull y Size en la entidad.|@Valid::Activa la validación en la capa que recibe el objeto.|ConstraintViolationException::Se lanza si una regla falla.|Mensajes::Define mensajes claros para el usuario.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
public class Mision {
    @Id
    private Long id;

    @NotBlank
    @Size(max = 80)
    private String titulo;
}`,
    ],
    [
      'Convertidores de atributos',
      'Guarda tipos personalizados como columnas simples.',
      'AttributeConverter::Traduce entre el tipo de dominio y el de base de datos.|Convert::Registra el convertidor en la entidad.|Ventaja::Mantienes tipos ricos sin tablas extra.|Cuidado::Los cambios de formato requieren migración.',
      `package dev.codequest.domain;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class EstadoConverter implements AttributeConverter<EstadoMision, String> {
    @Override
    public String convertToDatabaseColumn(EstadoMision estado) {
        return estado == null ? null : estado.name();
    }

    @Override
    public EstadoMision convertToEntityAttribute(String valor) {
        return valor == null ? null : EstadoMision.valueOf(valor);
    }
}`,
    ],
    [
      'Filtros dinámicos',
      'Activa condiciones reutilizables como borrado lógico o tenant.',
      'Filter::Condición que se aplica a una entidad y sesión.|EnableFilter::Activa el filtro y sus parámetros.|Uso::Soft delete y aislamiento por organización.|Riesgo::Un filtro olvidado puede ocultar datos legítimos.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import org.hibernate.annotations.Filter;
import org.hibernate.annotations.FilterDef;
import org.hibernate.annotations.ParamDef;

@Entity
@FilterDef(name = "activas", parameters = @ParamDef(name = "estado", type = String.class))
@Filter(name = "activas", condition = "estado = :estado")
public class Mision {
    @Id
    private Long id;
    private String estado;
}`,
    ],
    [
      'Multi-tenant',
      'Aísla datos por organización en la misma base de datos.',
      'Tenant identifier::Valor que identifica la organización.|Filter::Aplica el tenant a cada consulta.|Discriminador::Columna tenant_id en las tablas compartidas.|Pruebas::Verifica que un tenant no puede leer a otro.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import org.hibernate.annotations.Filter;
import org.hibernate.annotations.FilterDef;
import org.hibernate.annotations.ParamDef;

@Entity
@FilterDef(name = "tenant", parameters = @ParamDef(name = "tenantId", type = Long.class))
@Filter(name = "tenant", condition = "tenant_id = :tenantId")
public class Mision {
    @Id
    private Long id;
    private Long tenantId;
}`,
    ],
    [
      'Rendimiento',
      'Encuentra cuellos de botella con métricas y consultas concretas.',
      'N+1::Muchas consultas pequeñas en lugar de una.|Fetch join::Reduce consultas cuando la relación se usa.|Índices::Aceleran filtros y joins.|Paginación::Evita cargar tablas completas.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.jpa.repository.Query;

public interface RankingRepository {
    @Query("select h from Heroe h join fetch h.misiones order by h.xpTotal desc")
    List<Heroe> rankingConMisiones();
}`,
    ],
    [
      'Bloqueo',
      'Controla la concurrencia con bloqueo optimista o pesimista.',
      'Optimistic::Usa una versión y falla si otro cambió la fila.|Pessimistic::Bloquea la fila en la base de datos.|LockModeType::Declara el modo en la consulta.|Deadlock::Reduce el riesgo bloqueando en orden consistente.',
      `package dev.codequest.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface CuentaRepository extends JpaRepository<Cuenta, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Cuenta findWithLockById(Long id);
}`,
    ],
    [
      'Claves compuestas',
      'Modela tablas con identidad formada por varias columnas.',
      'EmbeddedId::Clave compuesta encapsulada en un objeto.|IdClass::Alternativa con varios campos en la entidad.|Equals y hashCode::La clave debe implementarlos correctamente.|Uso::Tablas puente con atributos propios.',
      `package dev.codequest.domain;

import jakarta.persistence.Embeddable;
import java.io.Serializable;

@Embeddable
public class InscripcionId implements Serializable {
    private Long heroeId;
    private Long misionId;

    public InscripcionId() {
    }
}`,
    ],
    [
      'Campos calculados',
      'Mapea expresiones SQL de solo lectura sin duplicar datos.',
      'Formula::Declara una expresión SQL calculada.|Read-only::El campo no se escribe desde Hibernate.|Uso::Totales o nombres completos.|Riesgo::La expresión depende del motor.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import org.hibernate.annotations.Formula;

@Entity
public class Heroe {
    @Id
    private Long id;
    private int xp;
    private int xpSiguiente;

    @Formula("xp_siguiente - xp")
    private int xpRestante;
}`,
    ],
    [
      'Entity graphs',
      'Declara qué partes del grafo cargar en cada consulta.',
      'EntityGraph::Nombre reutilizable de relaciones a cargar.|FetchGraph::Solo carga lo indicado.|LoadGraph::Carga lo indicado y deja el resto lazy.|Ventaja::Evita N+1 sin cambiar el mapeo global.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HeroeRepository extends JpaRepository<Heroe, Long> {
    @EntityGraph(attributePaths = {"misiones", "logros"})
    List<Heroe> findAll();
}`,
    ],
    [
      'Migraciones y esquema',
      'Mantén el esquema versionado y separado del código de arranque.',
      'Flyway::Aplica scripts SQL versionados.|Liquibase::Alternativa con changelogs XML, YAML o SQL.|Baseline::Punto de partida para bases existentes.|Producción::Nunca uses create-drop.',
      `-- V2__agregar_indice_estado.sql
ALTER TABLE misiones ADD COLUMN prioridad INT NOT NULL DEFAULT 0;
CREATE INDEX idx_mision_prioridad ON misiones(prioridad);`,
    ],
    [
      'Pruebas de persistencia',
      'Verifica mapeos, consultas y transacciones con una base real.',
      'DataJpaTest::Contexto JPA reducido.|Testcontainers::Base efímera y real.|Rollback::Aísla cada prueba.|Datos::Crea solo lo necesario y comprueba el SQL importante.',
      `package dev.codequest.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class HeroeRepositoryTest {
    @Autowired
    HeroeRepository repositorio;

    @Test
    void listaVaciaAlInicio() {
        assertThat(repositorio.findAll()).isEmpty();
    }
}`,
    ],
    [
      'Proyecto final: rendimiento de misiones',
      'Optimiza un listado con fetch joins, paginación e índices.',
      'Consulta::Carga héroes y misiones en una sola consulta.|Página::Limita el resultado y ordena por xp.|Índice::Añade uno para el filtro de estado.|Medición::Comprueba el número de consultas antes y después.',
      `package dev.codequest.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HeroeRepository extends JpaRepository<Heroe, Long> {
    @EntityGraph(attributePaths = "misiones")
    Page<Heroe> findByActivoTrue(Pageable pageable);
}`,
    ],
  ],
});
