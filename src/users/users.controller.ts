import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(Role.DEVELOPER)
  @ApiOperation({
    summary: 'Crear usuario [Solo DEVELOPER]',
    description:
      'Crea un nuevo usuario con rol USER. Solo los DEVELOPER pueden acceder a este endpoint.',
  })
  @ApiResponse({
    status: 201,
    description: 'Usuario creado exitosamente',
    schema: {
      example: {
        id: 'uuid-aqui',
        nombre: 'Juan Pérez',
        username: 'juanperez',
        role: 'USER',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos (validación fallida)',
    schema: {
      example: {
        statusCode: 400,
        message: ['El nombre es requerido', 'El username es requerido'],
        error: 'Bad Request',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado - Token JWT requerido',
    schema: {
      example: {
        statusCode: 401,
        message: 'Token inválido o no proporcionado. Por favor inicia sesión.',
        error: 'Unauthorized',
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Acceso denegado - Se requiere rol DEVELOPER',
    schema: {
      example: {
        statusCode: 403,
        message: 'Acceso denegado. Se requiere uno de los siguientes roles: DEVELOPER',
        error: 'Forbidden',
      },
    },
  })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DEVELOPER, Role.USER)
  @ApiOperation({
    summary: 'Obtener usuarios',
    description: `Retorna usuarios según el rol:
- **ADMIN**: Todos los usuarios del sistema
- **DEVELOPER**: Todos los usuarios del sistema  
- **USER**: Solo su propio perfil`,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de usuarios (o perfil propio para USER)',
    schema: {
      example: [
        {
          id: 'uuid-aqui',
          nombre: 'Juan Pérez',
          username: 'juanperez',
          role: 'USER',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado',
  })
  async findAll(@CurrentUser() currentUser: any) {
    // USER solo ve su propio perfil
    if (currentUser.role === Role.USER) {
      const user = await this.usersService.findOne(currentUser.id);
      return [user];
    }
    // ADMIN y DEVELOPER ven todos
    return this.usersService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DEVELOPER, Role.USER)
  @ApiOperation({
    summary: 'Obtener usuario por ID',
    description: 'Los USER solo pueden ver su propio perfil.',
  })
  @ApiParam({ name: 'id', description: 'UUID del usuario', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Usuario encontrado',
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'USER intentando acceder al perfil de otro usuario',
    schema: {
      example: {
        statusCode: 403,
        message: 'Solo puedes ver tu propio perfil',
        error: 'Forbidden',
      },
    },
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: any,
  ) {
    // USER solo puede ver su propio perfil
    if (currentUser.role === Role.USER && currentUser.id !== id) {
      throw new (await import('@nestjs/common')).ForbiddenException(
        'Solo puedes ver tu propio perfil',
      );
    }
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.DEVELOPER)
  @ApiOperation({
    summary: 'Actualizar usuario [Solo DEVELOPER]',
    description:
      'Actualiza nombre y/o contraseña de un usuario. Solo los DEVELOPER pueden acceder.',
  })
  @ApiParam({ name: 'id', description: 'UUID del usuario', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Usuario actualizado exitosamente',
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Acceso denegado - Se requiere rol DEVELOPER',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Eliminar usuario [Solo ADMIN]',
    description:
      'Elimina un usuario del sistema. Solo los ADMIN pueden acceder. No se puede eliminar al admin principal.',
  })
  @ApiParam({ name: 'id', description: 'UUID del usuario', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Usuario eliminado exitosamente',
    schema: {
      example: {
        message: 'Usuario "juanperez" eliminado exitosamente',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Acceso denegado - Se requiere rol ADMIN',
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }

  @Patch(':id/make-admin')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Promover usuario a ADMIN [Solo ADMIN]',
    description: 'Asigna el rol ADMIN a un usuario. Solo los ADMIN pueden hacerlo.',
  })
  @ApiParam({ name: 'id', description: 'UUID del usuario a promover', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Usuario promovido a ADMIN exitosamente',
    schema: {
      example: {
        id: 'uuid-aqui',
        nombre: 'Juan Pérez',
        username: 'juanperez',
        role: 'ADMIN',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Acceso denegado - Se requiere rol ADMIN',
  })
  makeAdmin(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.makeAdmin(id);
  }
}
