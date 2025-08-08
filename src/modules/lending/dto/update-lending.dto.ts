import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateDepositLendingDto {
  @ApiProperty({ 
    description: 'Lending ID', 
    example: '123', 
    required: false 
  })
  @IsString()
  @IsOptional()
  lendingId?: string;

  @ApiProperty({ 
    description: 'Priority order of the deposit', 
    example: 1,
    required: false 
  })
  @IsNumber()
  @IsOptional()
  priority?: number;

  @ApiProperty({ 
    description: 'Active status (1 = active, 0 = inactive)', 
    example: 1,
    required: false 
  })
  @IsNumber()
  @IsOptional()
  active?: number;
}
