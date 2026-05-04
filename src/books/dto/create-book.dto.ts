import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString, IsNotEmpty, IsOptional, IsNumber, IsPositive, MaxLength, Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBookDto {
  @ApiProperty({ example: '978-607-12-3456-7', description: 'ISBN del libro (único)' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(13)
  isbn: string;

  @ApiProperty({ example: 'Introducción a NestJS', description: 'Nombre del libro' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  bookName: string;

  @ApiProperty({ example: 'Kamil Mysliwiec', description: 'Nombre del autor' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  authorName: string;

  @ApiPropertyOptional({ example: '3ra Edición', description: 'Edición del libro' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  edition?: string;

  @ApiPropertyOptional({ example: 3, description: 'Número de copias disponibles en biblioteca' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  libraryCopyNo?: number;

  @ApiPropertyOptional({ example: 299.99, description: 'Precio del libro' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  price?: number;
}
