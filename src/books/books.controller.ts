import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Books')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @Roles(Role.ADMIN, Role.DEVELOPER)
  @ApiOperation({ summary: 'Registrar libro [ADMIN, DEVELOPER]' })
  @ApiResponse({ status: 201, description: 'Libro registrado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos' })
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DEVELOPER, Role.USER)
  @ApiOperation({ summary: 'Listar todos los libros [ADMIN, DEVELOPER, USER]' })
  @ApiResponse({ status: 200, description: 'Lista de libros' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  findAll() {
    return this.booksService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DEVELOPER, Role.USER)
  @ApiOperation({ summary: 'Obtener libro por ID' })
  @ApiParam({ name: 'id', description: 'ID del libro', type: 'number' })
  @ApiResponse({ status: 200, description: 'Libro encontrado' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 404, description: 'Libro no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.DEVELOPER)
  @ApiOperation({ summary: 'Actualizar libro [ADMIN, DEVELOPER]' })
  @ApiParam({ name: 'id', description: 'ID del libro', type: 'number' })
  @ApiResponse({ status: 200, description: 'Libro actualizado' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos' })
  @ApiResponse({ status: 404, description: 'Libro no encontrado' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookDto) {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar libro [Solo ADMIN]' })
  @ApiParam({ name: 'id', description: 'ID del libro', type: 'number' })
  @ApiResponse({ status: 200, description: 'Libro eliminado' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Solo ADMIN' })
  @ApiResponse({ status: 404, description: 'Libro no encontrado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }
}
