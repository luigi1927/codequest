import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'spring-data-jpa',
  language: 'springdatajpa',
  name: 'Spring Data JPA',
  prefix: 'jpa',
  fence: 'java',
  runner: 'validate',
  intro:
    'Spring Data JPA genera repositorios sobre JPA y te deja consultar la base de datos con métodos y JPQL. El objetivo es modelar bien las entidades, controlar las consultas y evitar que el rendimiento se degrade sin darte cuenta.',
  pitfalls: [
    'No expongas entidades con relaciones lazy directamente en JSON.',
    'Una consulta por cada elemento de una lista produce el problema N+1.',
    'Cascade no significa borrar siempre: elige la propagación con intención.',
    'No uses EAGER para todo; carga solo lo que la operación necesita.',
    'Las consultas nativas pierden portabilidad y deben justificarse.',
    'Toda consulta de escritura debe ejecutarse dentro de una transacción.',
  ],
  modules: [
    [
      'JPA, Hibernate y Spring Data',
      'Distingue la especificación, la implementación y la capa de repositorios.',
      'JPA::Especificación de mapeo objeto-relacional incluida en Jakarta EE.|Hibernate::Implementación de JPA que genera SQL y gestiona el ciclo de vida.|Spring Data JPA::Capa que crea repositorios y consultas sobre JPA.|Ventaja::Menos código repetido y consultas declarativas.',
      `package dev.codequest.repository;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MisionRepository extends JpaRepository<Mision, Long> {
}`,
    ],
    [
      'La entidad',
      'Convierte una clase en tabla con @Entity y una clave primaria.',
      'Entity::Marca la clase como entidad persistente.|Table::Permite cambiar el nombre de la tabla.|NoArgsConstructor::JPA necesita un constructor sin argumentos.|Identidad::La clave primaria distingue cada fila.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "misiones")
public class Mision {
    @Id
    private Long id;
    private String titulo;

    protected Mision() {
    }
}`,
    ],
    [
      'Identificadores',
      'Genera claves primarias de forma segura y eficiente.',
      'GeneratedValue::Delega la generación al proveedor o a la base de datos.|IDENTITY::Usa una columna autoincremental.|SEQUENCE::Usa una secuencia y permite asignar antes del insert.|UUID::Útil cuando los identificadores se generan en el cliente.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Heroe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nombre;
}`,
    ],
    [
      'Columnas y tipos',
      'Controla nulabilidad, longitud y nombres de columna.',
      'Column::Configura nombre, longitud, precisión y nulabilidad.|nullable::false convierte la regla en una restricción de base de datos.|Length::Limita el tamaño de un texto.|Enumerated::Guarda un enum como texto o como ordinal; prefiere texto.',
      `package dev.codequest.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;

@Entity
public class Mision {
    @Id
    private Long id;

    @Column(nullable = false, length = 80)
    private String titulo;

    @Enumerated(EnumType.STRING)
    private EstadoMision estado;
}`,
    ],
    [
      'ManyToOne',
      'Modela la relación en la que muchas filas apuntan a una.',
      'ManyToOne::Muchas misiones pertenecen a un mismo héroe.|JoinColumn::Define la columna de clave foránea.|Lazy::La relación se carga solo cuando se accede a ella.|Duenio::La entidad con la clave foránea es la dueña de la relación.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Mision {
    @Id
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "heroe_id")
    private Heroe heroe;
}`,
    ],
    [
      'OneToMany',
      'Modela una colección de hijos desde la entidad padre.',
      'OneToMany::Un héroe tiene muchas misiones.|mappedBy::Indica el campo de la entidad hija que posee la relación.|List vs Set::Set evita duplicados y List conserva orden.|Lazy::No cargues la colección si la pantalla no la necesita.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.List;

@Entity
public class Heroe {
    @Id
    private Long id;

    @OneToMany(mappedBy = "heroe")
    private List<Mision> misiones;
}`,
    ],
    [
      'ManyToMany',
      'Modela relaciones con tabla intermedia y decide quién la gestiona.',
      'ManyToMany::Muchos héroes pueden tener muchos logros.|JoinTable::Declara la tabla intermedia y sus columnas.|Duenio::Solo un lado debe gestionar la tabla intermedia.|Set::Evita duplicados en la colección.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import java.util.Set;

@Entity
public class Heroe {
    @Id
    private Long id;

    @ManyToMany
    @JoinTable(name = "heroe_logro",
        joinColumns = @JoinColumn(name = "heroe_id"),
        inverseJoinColumns = @JoinColumn(name = "logro_id"))
    private Set<Logro> logros;
}`,
    ],
    [
      'CrudRepository',
      'Empieza con las operaciones básicas de persistencia.',
      'CrudRepository::Ofrece save, findById, findAll, delete y count.|save::Inserta o actualiza según el identificador.|findById::Devuelve Optional y obliga a manejar la ausencia.|count::Cuenta filas sin cargar entidades.',
      `package dev.codequest.repository;

import org.springframework.data.repository.CrudRepository;

public interface HeroeRepository extends CrudRepository<Heroe, Long> {
}`,
    ],
    [
      'JpaRepository',
      'Añade paginación, ordenación y operaciones específicas de JPA.',
      'JpaRepository::Extiende CrudRepository y añade flush y batch.|findAll(Sort)::Devuelve todos los registros ordenados.|findAll(Pageable)::Devuelve una página con metadatos.|deleteInBatch::Elimina en bloque con cuidado en relaciones.',
      `package dev.codequest.repository;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MisionRepository extends JpaRepository<Mision, Long> {
}`,
    ],
    [
      'Consultas derivadas',
      'Genera consultas a partir del nombre del método.',
      'findBy::Prefijo que inicia una búsqueda por un campo.|And y Or::Combinan condiciones en el nombre.|OrderBy::Añade ordenación al resultado.|Distinct::Elimina duplicados cuando la relación los produce.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MisionRepository extends JpaRepository<Mision, Long> {
    List<Mision> findByEstadoOrderByTituloAsc(String estado);
    long countByHeroeIdAndCompletadaTrue(Long heroeId);
}`,
    ],
    [
      'JPQL',
      'Escribe consultas sobre entidades y campos, no sobre tablas.',
      'Query::Declara una consulta JPQL en el repositorio.|Param::Asocia un nombre a un parámetro.|Entity::JPQL usa nombres de clase y propiedades.|Portabilidad::JPQL se traduce al dialecto de la base de datos.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MisionRepository extends JpaRepository<Mision, Long> {
    @Query("select m from Mision m where m.heroe.id = :heroeId and m.completada = false")
    List<Mision> pendientesDe(@Param("heroeId") Long heroeId);
}`,
    ],
    [
      'Consultas nativas',
      'Usa SQL real solo cuando JPQL no alcanza y documenta el motivo.',
      'nativeQuery::Ejecuta SQL contra la base de datos concreta.|Mapeo::El resultado debe encajar con la entidad o una proyección.|Riesgo::El SQL nativo puede romperse al cambiar de motor.|Uso::Reportes complejos, funciones específicas o índices especiales.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface RankingRepository extends JpaRepository<Heroe, Long> {
    @Query(value = "select * from heroes order by xp_total desc limit 10", nativeQuery = true)
    List<Heroe> topDiez();
}`,
    ],
    [
      'Paginación y orden',
      'Devuelve resultados grandes por páginas con metadatos útiles.',
      'Pageable::Interfaz con página, tamaño y orden.|PageRequest::Construye una petición concreta.|Page::Incluye contenido y total de elementos.|Sort::Define el campo y la dirección del orden.',
      `package dev.codequest.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class MisionService {
    public Page<Mision> pagina(int numero) {
        PageRequest request = PageRequest.of(numero, 10, Sort.by("titulo").ascending());
        return repositorio.findAll(request);
    }
}`,
    ],
    [
      'Proyecciones',
      'Selecciona solo las columnas que la pantalla necesita.',
      'Projection::Interfaz o record con los campos deseados.|Constructor expression::JPQL puede construir un DTO directamente.|Menos datos::Evita cargar entidades completas para un listado.|Estabilidad::Una proyección es un contrato de lectura más pequeño.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.jpa.repository.Query;

public interface MisionResumenRepository {
    @Query("select new dev.codequest.web.MisionResumen(m.id, m.titulo) from Mision m")
    List<MisionResumen> resumenes();
}`,
    ],
    [
      'Especificaciones',
      'Combina filtros dinámicos sin concatenar JPQL a mano.',
      'Specification::Predicado reutilizable sobre una entidad.|Criteria API::Construye consultas tipadas en tiempo de ejecución.|and y or::Combinan especificaciones.|JpaSpecificationExecutor::Añade findAll(Specification) al repositorio.',
      `package dev.codequest.repository;

import org.springframework.data.jpa.domain.Specification;

public class MisionSpecs {
    public static Specification<Mision> delHeroe(Long heroeId) {
        return (root, query, cb) -> cb.equal(root.get("heroe").get("id"), heroeId);
    }

    public static Specification<Mision> completadas() {
        return (root, query, cb) -> cb.isTrue(root.get("completada"));
    }
}`,
    ],
    [
      'Transacciones',
      'Agrupa escrituras y define qué se revierte ante un error.',
      'Transactional::Marca los límites de una transacción.|Rollback::Las excepciones no controladas revierten por defecto.|readOnly::Optimiza consultas que no escriben.|Propagación::REQUIRED reutiliza la transacción existente.',
      `package dev.codequest.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CompraService {
    @Transactional
    public void comprar(Long heroeId, Long itemId) {
        heroeRepository.descontarMonedas(heroeId, 50);
        inventarioRepository.addItem(heroeId, itemId);
    }
}`,
    ],
    [
      'Auditoría',
      'Registra quién creó o modificó una entidad y cuándo.',
      'CreatedDate::Se rellena al insertar.|LastModifiedDate::Se actualiza en cada modificación.|CreatedBy::Guarda el usuario que creó la fila.|EnableJpaAuditing::Activa el rellenado automático.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.Id;
import java.time.Instant;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@EntityListeners(AuditingEntityListener.class)
public class Mision {
    @Id
    private Long id;

    @CreatedDate
    private Instant creadaEn;
}`,
    ],
    [
      'Ciclo de vida',
      'Entiende los estados de una entidad y cuándo se sincroniza con la base de datos.',
      'Transient::Objeto nuevo que aún no está gestionado.|Managed::Objeto asociado al contexto de persistencia.|Detached::Objeto que ya no está asociado.|Flush::Sincroniza los cambios pendientes con la base de datos.',
      `package dev.codequest.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MisionService {
    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public Mision guardar(Mision mision) {
        entityManager.persist(mision);
        return mision;
    }
}`,
    ],
    [
      'Lazy y Eager',
      'Elige cuándo se carga una relación y evita sorpresas fuera de la transacción.',
      'LAZY::Carga la relación al acceder a ella.|EAGER::La carga junto con la entidad principal.|LazyInitializationException::Ocurre al acceder a una relación lazy sin sesión abierta.|Fetch join::Carga la relación en la misma consulta cuando hace falta.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface HeroeRepository extends JpaRepository<Heroe, Long> {
    @Query("select distinct h from Heroe h join fetch h.misiones where h.id = :id")
    Heroe conMisiones(Long id);
}`,
    ],
    [
      'Problema N+1',
      'Detecta y corrige la consulta repetida por cada elemento de una lista.',
      'N+1::Una consulta para la lista y otra por cada relación.|Fetch join::Trae la relación en la consulta principal.|EntityGraph::Declara qué relaciones cargar en una consulta.|Batch fetching::Agrupa varias cargas en una sola consulta.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HeroeRepository extends JpaRepository<Heroe, Long> {
    @EntityGraph(attributePaths = "misiones")
    List<Heroe> findAll();
}`,
    ],
    [
      'Cascade',
      'Propaga operaciones a entidades relacionadas con intención.',
      'CascadeType.PERSIST::Guarda los hijos al guardar el padre.|CascadeType.REMOVE::Borra los hijos al borrar el padre.|CascadeType.ALL::Propaga todas las operaciones; úsalo con cuidado.|Diseño::La cascada debe reflejar la propiedad real del agregado.',
      `package dev.codequest.domain;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.List;

@Entity
public class Heroe {
    @Id
    private Long id;

    @OneToMany(mappedBy = "heroe", cascade = CascadeType.PERSIST)
    private List<Mision> misiones;
}`,
    ],
    [
      'orphanRemoval',
      'Elimina hijos cuando dejan de pertenecer a la colección del padre.',
      'orphanRemoval::Borra el hijo al quitarlo de la colección.|Diferencia::Cascade REMOVE borra al borrar el padre; orphanRemoval al desvincular.|Agregado::Úsalo cuando el hijo no tiene vida independiente.|Cuidado::No lo combines con relaciones compartidas.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.List;

@Entity
public class Heroe {
    @Id
    private Long id;

    @OneToMany(mappedBy = "heroe", orphanRemoval = true)
    private List<Mision> misiones;
}`,
    ],
    [
      'Objetos embebidos',
      'Agrupa columnas relacionadas en un tipo reutilizable.',
      'Embeddable::Clase cuyos campos se guardan en la tabla de la entidad.|Embedded::Incrusta el objeto embebido en la entidad.|Columnas::Puedes sobrescribir los nombres con AttributeOverride.|Valor::Un embebido no tiene identidad propia.',
      `package dev.codequest.domain;

import jakarta.persistence.Embeddable;

@Embeddable
public class Recompensa {
    private int xp;
    private int monedas;
}`,
    ],
    [
      'Herencia de entidades',
      'Mapea jerarquías de clases a tablas con una estrategia clara.',
      'SINGLE_TABLE::Una tabla para toda la jerarquía y una columna discriminadora.|JOINED::Una tabla por clase y joins para reconstruir.|TABLE_PER_CLASS::Una tabla por clase concreta.|Elección::SINGLE_TABLE es simple; JOINED normaliza; TABLE_PER_CLASS complica las consultas polimórficas.',
      `package dev.codequest.domain;

import jakarta.persistence.DiscriminatorColumn;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;

@Entity
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "tipo")
public class Personaje {
    @Id
    private Long id;
    private String nombre;
}`,
    ],
    [
      'Índices y restricciones',
      'Acelera búsquedas y protege la integridad desde la base de datos.',
      'Index::Mejora búsquedas por columnas usadas en filtros y joins.|UniqueConstraint::Evita duplicados a nivel de base de datos.|Check::Impone una regla como monedas >= 0.|Named queries::Puedes definir índices en el DDL de migración.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

@Entity
@Table(name = "misiones", indexes = {
    @Index(name = "idx_mision_estado", columnList = "estado"),
    @Index(name = "idx_mision_heroe", columnList = "heroe_id")
})
public class Mision {
    @Id
    private Long id;
}`,
    ],
    [
      'Migraciones con Flyway',
      'Versiona el esquema y evita cambios manuales en producción.',
      'Migración::Script SQL con versión y orden.|Flyway::Aplica migraciones pendientes al arrancar.|Baseline::Marca el punto de partida de una base existente.|Nunca editar::Una migración aplicada no se modifica; se crea otra.',
      `-- V1__crear_misiones.sql
CREATE TABLE misiones (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(80) NOT NULL,
    estado VARCHAR(20) NOT NULL,
    heroe_id BIGINT,
    CONSTRAINT fk_mision_heroe FOREIGN KEY (heroe_id) REFERENCES heroes(id)
);
CREATE INDEX idx_mision_estado ON misiones(estado);`,
    ],
    [
      'Pruebas de repositorios',
      'Verifica consultas y mapeos contra una base de datos real y efímera.',
      'DataJpaTest::Carga solo la capa JPA y configura una transacción por prueba.|Testcontainers::Levanta MySQL o PostgreSQL en un contenedor.|Rollback::Cada prueba revierte sus cambios por defecto.|Datos::Prepara solo las filas que la prueba necesita.',
      `package dev.codequest.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class MisionRepositoryTest {
    @Autowired
    MisionRepository repositorio;

    @Test
    void encuentraPorEstado() {
        assertThat(repositorio.findByEstadoOrderByTituloAsc("ACTIVA")).isEmpty();
    }
}`,
    ],
    [
      'Bloqueo optimista',
      'Evita que dos usuarios sobrescriban cambios sin darse cuenta.',
      'Version::Campo que incrementa en cada actualización.|OptimisticLockException::Se lanza si la versión cambió desde la lectura.|Reintento::La capa de servicio puede releer y reintentar.|Alternativa::El bloqueo pesimista reserva la fila, pero reduce concurrencia.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Version;

@Entity
public class Mision {
    @Id
    private Long id;

    @Version
    private long version;
}`,
    ],
    [
      'Borrado lógico',
      'Conserva el historial marcando filas como eliminadas en lugar de borrarlas.',
      'DeletedAt::Fecha que indica el borrado lógico.|Filtro::Las consultas normales deben excluir las filas borradas.|Restauración::Puedes recuperar un registro si el negocio lo permite.|Índices::Incluye la columna de borrado en los índices de búsqueda.',
      `package dev.codequest.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.time.Instant;

@Entity
public class Mision {
    @Id
    private Long id;
    private Instant deletedAt;

    public boolean eliminada() {
        return deletedAt != null;
    }
}`,
    ],
    [
      'Proyecto final: repositorio de misiones',
      'Combina entidades, relaciones, consultas, paginación y pruebas.',
      'Modelo::Misión con estado, héroe y recompensa embebida.|Consultas::Derivadas para filtros simples y JPQL para joins.|Paginación::Listado paginado y ordenado por fecha.|Calidad::Prueba el repositorio con una base efímera.',
      `package dev.codequest.repository;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface MisionRepository extends JpaRepository<Mision, Long> {
    Page<Mision> findByEstado(String estado, Pageable pageable);

    @Query("select m from Mision m join fetch m.heroe where m.completada = false")
    List<Mision> pendientesConHeroe();
}`,
    ],
  ],
});
