import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsOptional, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBookLoanDto {
  @ApiProperty({ example: 1, description: 'ID de membresía del miembro que toma el préstamo' })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  membershipId: number;

  @ApiProperty({ example: [1, 2], description: 'Lista de IDs de libros incluidos en el préstamo', type: [Number] })
  @IsArray()
  @IsNotEmpty()
  bookIds: number[];

  @ApiProperty({ example: '2026-05-03', description: 'Fecha de emisión (YYYY-MM-DD)' })
  @IsString()
  @IsNotEmpty()
  issueDate: string;

  @ApiProperty({ example: '2026-05-17', description: 'Fecha límite de devolución (YYYY-MM-DD)' })
  @IsString()
  @IsNotEmpty()
  dueDate: string;

  @ApiPropertyOptional({ example: '2026-05-10', description: 'Fecha de devolución real (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  returnDate?: string;
}
