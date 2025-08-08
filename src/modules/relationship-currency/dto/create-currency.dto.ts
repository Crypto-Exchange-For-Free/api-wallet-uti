import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class CreateChildCurrencyDto {
  @ApiProperty({ type: Number, example: 50 })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  parent_id: string;

  @ApiProperty({ type: Array<String>, example: ['usdt-trc20'] })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  childs: string[];
}
