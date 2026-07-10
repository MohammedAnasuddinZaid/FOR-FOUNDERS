import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as helmet from 'helmet';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);

  const apiPrefix = configService.get('app.apiPrefix', 'api');
  const apiVersion = configService.get('app.apiVersion', 'v1');
  const globalPrefix = `${apiPrefix}/${apiVersion}`;
  app.setGlobalPrefix(globalPrefix);

  app.use(helmet.default({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }));
  app.use(cookieParser());

  const corsOrigins = configService.get('app.corsOrigins', 'http://localhost:3001');
  const origins = corsOrigins.split(',').map((o: string) => o.trim());
  app.enableCors({
    origin: origins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    exposedHeaders: ['Set-Cookie'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  const swaggerEnabled = configService.get('app.swaggerEnabled', true);
  if (swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(configService.get('app.swaggerTitle', 'NexusHR API'))
      .setDescription(configService.get('app.swaggerDescription', 'NexusHR AI HR Operating System API'))
      .setVersion(configService.get('app.swaggerVersion', '1.0'))
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addCookieAuth('refresh_token')
      .addApiKey({ type: 'apiKey', name: 'X-API-Key', in: 'header' }, 'Api-Key')
      .addTag('Health', 'Health check endpoints')
      .addTag('Auth', 'Authentication endpoints')
      .addTag('Organizations', 'Organization management')
      .addTag('Users', 'User management')
      .addTag('Employees', 'Employee management')
      .addTag('Departments', 'Department management')
      .addTag('Jobs', 'Job management')
      .addTag('Candidates', 'Candidate management')
      .addTag('Applications', 'Application management')
      .addTag('Interviews', 'Interview management')
      .addTag('Offers', 'Offer management')
      .addTag('Attendance', 'Attendance management')
      .addTag('Leave', 'Leave management')
      .addTag('Performance', 'Performance management')
      .addTag('Learning', 'Learning management')
      .addTag('Knowledge', 'Knowledge management')
      .addTag('Documents', 'Document management')
      .addTag('Workflows', 'Workflow management')
      .addTag('Notifications', 'Notification management')
      .addTag('Analytics', 'Analytics endpoints')
      .addTag('AI Services', 'AI services endpoints')
      .addTag('Integrations', 'Integration management')
      .addTag('Audit', 'Audit log endpoints')
      .addTag('Admin', 'Admin endpoints')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(
      configService.get('app.swaggerPath', 'docs'),
      app,
      document,
      {
        swaggerOptions: {
          persistAuthorization: true,
          tagsSorter: 'alpha',
          operationsSorter: 'alpha',
        },
      },
    );
    logger.log(`Swagger docs available at /${configService.get('app.swaggerPath', 'docs')}`);
  }

  const port = configService.get('app.port', 3000);
  await app.listen(port);
  logger.log(`Application running on port ${port}`);
  logger.log(`API prefix: ${globalPrefix}`);
}

bootstrap().catch((err) => {
  Logger.error('Failed to start application', err);
  process.exit(1);
});
