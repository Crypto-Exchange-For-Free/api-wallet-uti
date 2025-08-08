import {
  Controller,
  Req,
  Logger,
  UseFilters,
  Res,
  Get,
  Delete,
  Param,
  BadRequestException,
  Post,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiParam, ApiTags } from '@nestjs/swagger';
import { get } from 'lodash';
import NP from 'number-precision';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import { WithdrawLimitService } from 'src/shared/services/withdraw-limit.service';
import {
  outputErrorWrapper,
  outputSuccessWrapper,
} from 'src/shared/http/outputSuccessWrapper';
import { PeatioService } from 'src/shared/services/peatio.service';
import { I18nService, logger } from 'nestjs-i18n';

NP.enableBoundaryChecking(false);

@ApiTags('User Beneficiary API')
@Controller('user/wallet/beneficiary')
export class BeneficiaryController {
  constructor(
    private readonly i18n: I18nService,
    private readonly peatioService: PeatioService,
    private readonly logger: Logger = new Logger(BeneficiaryController.name)
  ) {}

  @Post(':id')
  @ApiParam({
    name: 'id',
    type: 'string',
  })
  @UseFilters(HttpExceptionFilter)
  async deleteBeneficiary(
    @Param() { id },
    @Req() req: Request,
    @Res() res: Response
  ) {
    const uid = get(req, 'session.uid', '');
    const address = get(req, 'body.address');
    const { id: memberId } = await this.peatioService.getMemberByUid(uid);
    const isWithdrawing = await this.peatioService.isWithdrawing(
      address,
      memberId
    );

    if (isWithdrawing) {
      throw new BadRequestException('The address is already withdrawing');
    }

    try {
      await this.peatioService.deleteBeneficiary(id, req);
    } catch (error) {
      logger.debug('Error deletingBeneficiary', JSON.stringify(error));
      return res.status(error.code);
    }
    return res.status(200).send();
  }
}
