import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  // Validación global con whitelist
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('EXAMEN II AIPG')
    .setDescription(
      `## API REST
      
Roles del sistema
- **ADMIN**: Acceso total. Puede eliminar usuarios y promover a ADMIN.
- **DEVELOPER**: Puede crear y actualizar usuarios. Ve todos los usuarios.
- **USER**: Solo puede ver su propio perfil.
Flujo de autenticación
1. Haz login con \`POST /auth/login\`
2. Copia el token JWT recibido
3. Haz clic en **Authorize**  e ingresa: \`Bearer <tu_token>\`
      `,
    )
    .setVersion('1.0')
    .addServer('https://examen-ii-aipg-1.onrender.com')
    .addServer('http://localhost:3000')

    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Ingresa tu token JWT aquí',
      },
      'JWT-auth',
    )
    .addTag('Auth', 'Registro e inicio de sesión')
    .addTag('Users', 'Gestión de usuarios (requiere autenticación)')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Aplicación corriendo en: http://localhost:3000`);
  console.log(`Documentación Swagger: http://localhost:3000/api`);
}

bootstrap();
