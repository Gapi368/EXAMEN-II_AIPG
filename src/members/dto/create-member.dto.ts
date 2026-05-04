import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEmail, IsOptional, MaxLength } from 'class-validator';

export class CreateMemberDto {
  @ApiProperty({ example: 'Juan Pérez García', description: 'Nombre completo del miembro' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @ApiProperty({ example: 'juan.perez@email.com', description: 'Correo electrónico único' })
  @IsEmail({}, { message: 'El email no tiene un formato válido' })
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '555-1234567', description: 'Número de contacto' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  contactNo?: string;

  @ApiPropertyOptional({ example: 'Calle Juárez 45, Zacatecas', description: 'Dirección del miembro' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '1995-08-15', description: 'Fecha de nacimiento (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  dob?: string;
}
