import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UpdateChildCurrencyDto {
  @ApiProperty({ type: Number, example: 50 })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  parent_id: string;

  @ApiProperty({ type: Array<String>, example: ['usdt-trc20'] })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  newChilds: string[];


  @ApiProperty({ type: Array<Number>, example: [1, 2] })
  @IsNotEmpty({ message: i18nValidationMessage('validation.NOT_EMPTY') })
  removedIds: number[];
}
