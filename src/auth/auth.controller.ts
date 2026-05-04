import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Registrar nuevo usuario',
    description: `Crea una nueva cuenta de usuario.
El username debe ser único en el sistema.`,
  })
  @ApiResponse({
    status: 201,
    description: 'Usuario registrado exitosamente',
    schema: {
      example: {
        message: 'Usuario registrado exitosamente',
        user: {
          id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
          nombre: 'María López',
          username: 'marialopez',
          role: 'USER',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos (validación fallida o campo no permitido)',
    schema: {
      example: {
        statusCode: 400,
        message: [
          'El nombre es requerido',
          'El username solo puede contener letras, números y guión bajo',
          'La contraseña debe incluir al menos una mayúscula, una minúscula y un número',
        ],
        error: 'Bad Request',
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'El username ya está en uso',
    schema: {
      example: {
        statusCode: 409,
        message: 'El username "marialopez" ya está en uso. Por favor elige otro.',
        error: 'Conflict',
      },
    },
  })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Iniciar sesión',
    description: `Autentica al usuario y retorna un token JWT.
Usa el token recibido en el botón **Authorize** (🔒) de Swagger para acceder a los endpoints protegidos.`,
  })
  @ApiResponse({
    status: 200,
    description: 'Login exitoso - retorna token JWT',
    schema: {
      example: {
        message: 'Login exitoso',
        access_token:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMyIsInVzZXJuYW1lIjoiYWRtaW4iLCJyb2xlIjoiQURNSU4ifQ.signature',
        token_type: 'Bearer',
        user: {
          id: 'uuid-aqui',
          username: 'admin',
          nombre: 'Administrador',
          role: 'ADMIN',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos',
    schema: {
      example: {
        statusCode: 400,
        message: ['El username es requerido', 'La contraseña es requerida'],
        error: 'Bad Request',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciales incorrectas',
    schema: {
      example: {
        statusCode: 401,
        message: 'Credenciales incorrectas. Verifica tu username y contraseña.',
        error: 'Unauthorized',
      },
    },
  })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
