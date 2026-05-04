import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'admin',
    description: 'Nombre de usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'El username es requerido' })
  username: string;

  @ApiProperty({
    example: 'Admin1234!',
    description: 'Contraseña del usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  password: string;
}
