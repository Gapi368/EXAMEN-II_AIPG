import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { BookLoansService } from './book-loans.service';
import { CreateBookLoanDto } from './dto/create-book-loan.dto';
import { UpdateBookLoanDto } from './dto/update-book-loan.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Book Loans')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('book-loans')
export class BookLoansController {
  constructor(private readonly bookLoansService: BookLoansService) {}

  @Post()
  @Roles(Role.ADMIN, Role.DEVELOPER)
  @ApiOperation({
    summary: 'Crear préstamo [ADMIN, DEVELOPER]',
    description: 'Registra que un miembro toma prestados uno o más libros (relaciones "take" y "has" del diagrama).',
  })
  @ApiResponse({ status: 201, description: 'Préstamo creado con miembro y libros asociados' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos' })
  @ApiResponse({ status: 404, description: 'Miembro o libro no encontrado' })
  create(@Body() dto: CreateBookLoanDto) {
    return this.bookLoansService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DEVELOPER, Role.USER)
  @ApiOperation({ summary: 'Listar todos los préstamos' })
  @ApiResponse({ status: 200, description: 'Lista de préstamos con miembro y libros' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  findAll() {
    return this.bookLoansService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DEVELOPER, Role.USER)
  @ApiOperation({ summary: 'Obtener préstamo por ID' })
  @ApiParam({ name: 'id', description: 'ID del préstamo', type: 'number' })
  @ApiResponse({ status: 200, description: 'Préstamo encontrado' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 404, description: 'Préstamo no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookLoansService.findOne(id);
  }

  @Get('member/:membershipId')
  @Roles(Role.ADMIN, Role.DEVELOPER, Role.USER)
  @ApiOperation({ summary: 'Ver préstamos de un miembro específico' })
  @ApiParam({ name: 'membershipId', description: 'ID de membresía', type: 'number' })
  @ApiResponse({ status: 200, description: 'Préstamos del miembro' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 404, description: 'Miembro no encontrado' })
  findByMember(@Param('membershipId', ParseIntPipe) membershipId: number) {
    return this.bookLoansService.findByMember(membershipId);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.DEVELOPER)
  @ApiOperation({ summary: 'Actualizar préstamo [ADMIN, DEVELOPER]', description: 'Útil para registrar la devolución (returnDate).' })
  @ApiParam({ name: 'id', description: 'ID del préstamo', type: 'number' })
  @ApiResponse({ status: 200, description: 'Préstamo actualizado' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Sin permisos' })
  @ApiResponse({ status: 404, description: 'Préstamo no encontrado' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookLoanDto) {
    return this.bookLoansService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar préstamo [Solo ADMIN]' })
  @ApiParam({ name: 'id', description: 'ID del préstamo', type: 'number' })
  @ApiResponse({ status: 200, description: 'Préstamo eliminado' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  @ApiResponse({ status: 403, description: 'Solo ADMIN' })
  @ApiResponse({ status: 404, description: 'Préstamo no encontrado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.bookLoansService.remove(id);
  }
}
