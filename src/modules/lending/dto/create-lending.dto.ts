import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateDepositLendingDto {
  @ApiProperty({ description: 'Currency ID', example: 'btc' })
  @IsString()
  @IsNotEmpty()
  currency_id: string;

  @ApiProperty({ description: 'Lending ID', required: false, example: '1' })
  @IsString()
  @IsOptional()
  lending_id?: string;

  @ApiProperty({ description: 'Priority', example: 1 })
  @IsNumber()
  @IsOptional()
  priority?: number;
}
