import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsOptional, IsEnum, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod } from '../entities/payment.entity';

export class CreatePaymentDto {
  @ApiProperty({ example: 1, description: 'ID de membresía del miembro que realiza el pago' })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  membershipId: number;

  @ApiProperty({ example: 150.00, description: 'Monto del pago' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  amount: number;

  @ApiPropertyOptional({ example: 'Multa por devolución tardía del préstamo #5', description: 'Descripción del pago' })
  @IsOptional()
  @IsString()
  paymentDescription?: string;

  @ApiProperty({ example: 'CASH', enum: PaymentMethod, description: 'Método de pago' })
  @IsEnum(PaymentMethod, { message: 'paymentMethod debe ser: CASH, CARD, TRANSFER u ONLINE' })
  @IsNotEmpty()
  paymentMethod: PaymentMethod;

  @ApiProperty({ example: '2026-05-03', description: 'Fecha del pago (YYYY-MM-DD)' })
  @IsString()
  @IsNotEmpty()
  paymentDate: string;
}
