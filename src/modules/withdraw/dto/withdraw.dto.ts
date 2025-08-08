import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class WithdrawCCYBodyDto {
  @ApiProperty({ type: Number, example: 50 })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  amount: number;

  @ApiProperty({ type: String, example: 'usdt-trc20' })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  currency: string;

  @ApiProperty({ type: String, example: '1234' })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  otp: string;

  @ApiProperty({ type: String, example: 8 })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  beneficiary_id: string;
}
