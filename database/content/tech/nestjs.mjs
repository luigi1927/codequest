import { makeTechCurriculum } from '../tech-factory.mjs';

export default makeTechCurriculum({
  key: 'nestjs',
  language: 'nestjs',
  name: 'NestJS',
  prefix: 'nest',
  fence: 'typescript',
  runner: 'validate',
  intro:
    'NestJS organiza el backend en módulos, controladores y servicios con inyección de dependencias. Su arquitectura opinionada facilita crecer con validación, seguridad, pruebas y documentación sin perder claridad.',
  pitfalls: [
    'No pongas lógica de negocio en el controlador: delega en servicios.',
    'Un provider debe estar declarado en el módulo que lo usa o exportado por otro.',
    'Los DTOs sin ValidationPipe no validan nada en tiempo de ejecución.',
    'No devuelvas entidades con campos sensibles; usa DTOs de salida.',
    'Un guard no sustituye la validación de propiedad del recurso.',
    'No mezcles acceso a datos con reglas de negocio en el mismo servicio.',
  ],
  modules: [
    [
      'Qué es NestJS',
      'Entiende la arquitectura modular y el contenedor de dependencias.',
      'Módulo::Agrupa controladores y providers relacionados.|Controlador::Expone rutas HTTP.|Servicio::Contiene lógica de negocio.|Provider::Objeto que el contenedor puede inyectar.',
      `import { Module } from '@nestjs/common';
import { MisionesController } from './misiones.controller';
import { MisionesService } from './misiones.service';

@Module({
  controllers: [MisionesController],
  providers: [MisionesService]
})
export class MisionesModule { }`,
    ],
    [
      'CLI',
      'Genera y ejecuta la aplicación con el CLI oficial.',
      'nest new::Crea el proyecto.|nest generate::Genera módulos, controladores y servicios.|nest start --watch::Modo desarrollo.|nest build::Compila a dist.',
      `nest new codequest-api
cd codequest-api
nest generate module misiones
nest generate controller misiones
nest generate service misiones
nest start --watch`,
    ],
    [
      'Módulos',
      'Organiza la aplicación por dominios y controla qué se exporta.',
      'imports::Módulos que este módulo necesita.|providers::Servicios disponibles en el módulo.|controllers::Rutas que expone.|exports::Providers que otros módulos pueden usar.',
      `import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mision } from './mision.entity';
import { MisionesService } from './misiones.service';

@Module({
  imports: [TypeOrmModule.forFeature([Mision])],
  providers: [MisionesService],
  exports: [MisionesService]
})
export class MisionesModule { }`,
    ],
    [
      'Controladores',
      'Expón endpoints y delega el trabajo al servicio.',
      'Controller::Marca la clase como controlador.|Get y Post::Decoradores de método HTTP.|Param y Body::Extraen datos de la petición.|Service::El controlador solo orquesta la llamada.',
      `import { Controller, Get, Param } from '@nestjs/common';
import { MisionesService } from './misiones.service';

@Controller('misiones')
export class MisionesController {
  constructor(private readonly misiones: MisionesService) { }

  @Get(':id')
  buscar(@Param('id') id: string) {
    return this.misiones.buscar(Number(id));
  }
}`,
    ],
    [
      'Servicios',
      'Concentra la lógica de negocio y las dependencias de datos.',
      'Injectable::Marca la clase como provider.|Responsabilidad::Coordina reglas y repositorios.|Testabilidad::Se puede probar sin HTTP.|Errores::Lanza excepciones de Nest cuando una regla falla.',
      `import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mision } from './mision.entity';

@Injectable()
export class MisionesService {
  constructor(@InjectRepository(Mision) private readonly repo: Repository<Mision>) { }

  async buscar(id: number) {
    const mision = await this.repo.findOneBy({ id });
    if (!mision) throw new NotFoundException('Misión no encontrada');
    return mision;
  }
}`,
    ],
    [
      'Inyección de dependencias',
      'Recibe providers por constructor y controla su alcance.',
      'constructor injection::Nest resuelve las dependencias al crear el provider.|@Injectable::Declara que la clase participa en la inyección.|Scope::Default, request o transient según el ciclo de vida.|Tokens::Puedes inyectar valores con @Inject.',
      `import { Injectable, Inject } from '@nestjs/common';

export const RELOJ = 'RELOJ';

@Injectable()
export class MisionesService {
  constructor(@Inject(RELOJ) private readonly reloj: { ahora(): Date }) { }

  fecha() {
    return this.reloj.ahora();
  }
}`,
    ],
    [
      'DTOs y validación',
      'Valida la entrada antes de que llegue al servicio.',
      'DTO::Objeto con los campos de entrada.|class-validator::Decoradores como IsString y Min.|ValidationPipe::Valida y transforma el cuerpo.|whitelist::Elimina campos no declarados.',
      `import { IsInt, IsString, MaxLength, Min } from 'class-validator';

export class CrearMisionDto {
  @IsString()
  @MaxLength(80)
  titulo!: string;

  @IsInt()
  @Min(1)
  xp!: number;
}

// main.ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));`,
    ],
    [
      'Pipes',
      'Transforma y valida parámetros de forma reutilizable.',
      'PipeTransform::Interfaz con transform.|ParseIntPipe::Convierte y valida un entero.|ValidationPipe::Valida DTOs.|Custom pipe::Encapsula una regla propia.',
      `import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';

@Controller('misiones')
export class MisionesController {
  @Get(':id')
  buscar(@Param('id', ParseIntPipe) id: number) {
    return { id };
  }
}`,
    ],
    [
      'Guards',
      'Decide si una petición puede continuar.',
      'CanActivate::Interfaz del guard.|ExecutionContext::Acceso a la petición y al handler.|Reflector::Lee metadatos de roles.|true o false::Permite o deniega la petición.',
      `import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    return Boolean(request.headers.authorization);
  }
}`,
    ],
    [
      'Interceptors',
      'Envuelve la ejecución para transformar respuestas o medir tiempos.',
      'NestInterceptor::Interfaz con intercept.|CallHandler::Continúa la ejecución.|RxJS::Puedes mapear o capturar errores.|Uso::Logs, trazas y formato de respuesta.',
      `import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class TiempoInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const inicio = Date.now();
    return next.handle().pipe(tap(() => console.log('ms', Date.now() - inicio)));
  }
}`,
    ],
    [
      'Filtros de excepción',
      'Convierte errores en respuestas HTTP consistentes.',
      'ExceptionFilter::Captura excepciones.|Catch::Declara el tipo de excepción.|HttpException::Base de las excepciones HTTP de Nest.|ProblemDetails::Formato estándar de error.',
      `import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';

@Catch(HttpException)
export class HttpErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();
    response.status(exception.getStatus()).json({
      statusCode: exception.getStatus(),
      message: exception.message
    });
  }
}`,
    ],
    [
      'Middleware',
      'Ejecuta lógica antes del guard y del controlador.',
      'NestMiddleware::Interfaz con use.|configure::Registra el middleware en un módulo.|Orden::Middleware, guards, interceptors y pipes.|Uso::Trazas, CORS o cuerpo crudo.',
      `import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class TrazaMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    res.setHeader('X-Traza', 'codequest');
    next();
  }
}`,
    ],
    [
      'Configuración',
      'Lee variables de entorno con tipado y valores por defecto.',
      'ConfigModule::Módulo de configuración.|ConfigService::Acceso tipado a valores.|envFilePath::Archivo .env por entorno.|Validación::Falla al arrancar si falta una variable obligatoria.',
      `import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      cache: true
    })
  ]
})
export class AppModule { }`,
    ],
    [
      'TypeORM',
      'Mapea entidades y repositorios dentro de Nest.',
      'forRoot::Configura la conexión.|forFeature::Registra repositorios por módulo.|Entity::Clase mapeada a tabla.|Repository::Acceso tipado a datos.',
      `import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      database: 'codequest',
      entities: [],
      synchronize: false
    })
  ]
})
export class AppModule { }`,
    ],
    [
      'Prisma',
      'Alternativa a TypeORM con cliente tipado y migraciones.',
      'PrismaService::Envuelve PrismaClient y gestiona la conexión.|schema.prisma::Modelo y datasource.|generate::Genera el cliente tipado.|migrate::Versiona el esquema.',
      `import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}`,
    ],
    [
      'Autenticación JWT',
      'Emite y valida tokens para proteger la API.',
      'JwtModule::Registra la clave y la expiración.|JwtService::Firma y verifica tokens.|PassportStrategy::Valida el token en cada petición.|AuthGuard::Protege rutas.',
      `import { JwtModule } from '@nestjs/jwt';
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' }
    })
  ],
  providers: [AuthService],
  exports: [AuthService]
})
export class AuthModule { }`,
    ],
    [
      'Roles y permisos',
      'Autoriza acciones según el rol del usuario autenticado.',
      'Roles decorator::Marca los roles permitidos en un handler.|Reflector::Lee los metadatos.|RolesGuard::Comprueba el rol del usuario.|Mínimo privilegio::Concede solo lo necesario.',
      `import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

// Uso
@Roles('ADMIN')
@Get('panel')
panel() {
  return { ok: true };
}`,
    ],
    [
      'Swagger',
      'Documenta la API y genera una interfaz de prueba.',
      'SwaggerModule::Configura OpenAPI.|DocumentBuilder::Describe título y versión.|ApiProperty::Documenta un DTO.|/api::Interfaz generada.',
      `import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = new DocumentBuilder().setTitle('CodeQuest API').setVersion('1.0').build();
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config));
  await app.listen(3000);
}
bootstrap();`,
    ],
    [
      'Pruebas unitarias',
      'Prueba servicios con dependencias simuladas.',
      'Test.createTestingModule::Crea un módulo de prueba.|useValue::Sustituye un provider.|jest.fn::Crea un doble controlado.|Aislar::Prueba una unidad sin base de datos ni HTTP.',
      `import { Test } from '@nestjs/testing';
import { MisionesService } from './misiones.service';

describe('MisionesService', () => {
  it('crea el servicio', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [MisionesService, { provide: 'REPO', useValue: {} }]
    }).compile();

    expect(moduleRef.get(MisionesService)).toBeDefined();
  });
});`,
    ],
    [
      'Pruebas E2E',
      'Verifica el flujo HTTP completo con la aplicación real.',
      'supertest::Ejecuta peticiones contra la app.|INestApplication::Instancia de Nest en pruebas.|beforeAll::Arranca la app una vez.|afterAll::Ciérrala al terminar.',
      `import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  it('responde salud', () => request(app.getHttpServer()).get('/salud').expect(200));
  afterAll(async () => app.close());
});`,
    ],
    [
      'WebSockets',
      'Comunica al cliente en tiempo real con eventos.',
      'WebSocketGateway::Declara un gateway.|SubscribeMessage::Escucha un evento.|ConnectedSocket::Acceso al socket.|broadcast::Envía a todos los clientes.',
      `import { OnGatewayConnection, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: true })
export class JuegoGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    client.emit('bienvenida', { mensaje: 'Conectado' });
  }
}`,
    ],
    [
      'Microservicios',
      'Expón la lógica por mensajes en lugar de solo HTTP.',
      'Transport::TCP, Redis, Kafka o NATS.|MessagePattern::Escucha un mensaje.|ClientProxy::Envía mensajes.|Ventaja::Desacopla servicios y permite escalar.',
      `import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class MisionesConsumer {
  @MessagePattern('mision.completada')
  completar(@Payload() datos: { id: number }) {
    return { id: datos.id, estado: 'COMPLETADA' };
  }
}`,
    ],
    [
      'Colas',
      'Procesa trabajo pesado de forma asíncrona con reintentos.',
      'BullModule::Registra una cola.|Processor::Consume trabajos.|Job::Unidad de trabajo.|Reintentos::Configura intentos y backoff.',
      `import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';

@Processor('correos')
export class CorreoProcessor {
  @Process('bienvenida')
  async enviar(job: Job<{ correo: string }>) {
    console.log('Enviando a', job.data.correo);
  }
}`,
    ],
    [
      'Caché',
      'Reduce consultas repetidas con una capa de caché.',
      'CacheModule::Registra la caché.|CacheInterceptor::Cachea respuestas automáticamente.|TTL::Tiempo de vida de una entrada.|Invalidación::Borra la clave cuando cambian los datos.',
      `import { CacheModule } from '@nestjs/common';
import { Module } from '@nestjs/common';

@Module({
  imports: [
    CacheModule.register({
      ttl: 60,
      max: 100,
      isGlobal: true
    })
  ]
})
export class AppModule { }`,
    ],
    [
      'Tareas programadas',
      'Ejecuta mantenimiento con expresiones cron.',
      'ScheduleModule::Activa el planificador.|Cron::Declara la expresión.|Timeout::Ejecuta una vez tras un retraso.|Interval::Repite cada cierto tiempo.',
      `import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class RecordatoriosService {
  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  recordar() {
    console.log('Recordatorio diario');
  }
}`,
    ],
    [
      'Logging',
      'Registra eventos con contexto y niveles.',
      'Logger::Servicio de logs de Nest.|setContext::Identifica el origen.|Niveles::log, warn, error y debug.|Datos sensibles::Nunca registres tokens completos.',
      `import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MisionesService {
  private readonly logger = new Logger(MisionesService.name);

  completar(id: number) {
    this.logger.log('Misión completada ' + id);
  }
}`,
    ],
    [
      'Health checks',
      'Expón el estado de la aplicación y sus dependencias.',
      'Terminus::Módulo de salud.|HealthCheck::Comprueba base de datos o disco.|@HealthCheck::Marca el endpoint.|Kubernetes::Usa el endpoint para readiness y liveness.',
      `import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';

@Controller('salud')
export class SaludController {
  constructor(private readonly health: HealthCheckService) { }

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([]);
  }
}`,
    ],
    [
      'Seguridad',
      'Aplica validación, CORS, helmet y límites de peticiones.',
      'helmet::Cabeceras de seguridad.|CORS::Orígenes permitidos.|Throttler::Límite de peticiones.|ValidationPipe::Entrada validada.',
      `import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.enableCors({ origin: 'https://codequest.dev' });
  await app.listen(3000);
}
bootstrap();`,
    ],
    [
      'Despliegue',
      'Prepara la aplicación para ejecutarse en producción.',
      'build::Compila a dist.|node dist/main::Ejecuta el artefacto.|Variables::Configura secretos fuera del código.|Salud::Comprueba /salud antes de recibir tráfico.',
      `{
  "scripts": {
    "build": "nest build",
    "start:prod": "node dist/main.js",
    "test:e2e": "jest --config ./test/jest-e2e.json"
  }
}`,
    ],
    [
      'Proyecto final: API de misiones',
      'Integra módulos, validación, autenticación, datos y pruebas.',
      'Módulos::Auth, misiones y salud.|Flujo::Guard valida token, pipe valida DTO y servicio aplica reglas.|Errores::Filtro global con respuestas consistentes.|Calidad::Pruebas unitarias y E2E.',
      `import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { MisionesModule } from './misiones/misiones.module';
import { SaludModule } from './salud/salud.module';

@Module({
  imports: [AuthModule, MisionesModule, SaludModule]
})
export class AppModule { }`,
    ],
  ],
});
