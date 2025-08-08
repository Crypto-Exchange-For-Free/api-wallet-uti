import { Controller, Req, Logger, UseFilters, Res, Get } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { get } from 'lodash';
import NP from 'number-precision';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import { WithdrawLimitService } from 'src/shared/services/withdraw-limit.service';
import { outputSuccessWrapper } from 'src/shared/http/outputSuccessWrapper';

NP.enableBoundaryChecking(false);

@ApiTags('User Withdraw Limit API')
@Controller('user/wallet/withdraw-limit')
export class WithdrawController {
  constructor(
    private readonly withdrawLimitService: WithdrawLimitService,
    private readonly logger: Logger = new Logger(WithdrawController.name)
  ) {}

  @Get('')
  @UseFilters(HttpExceptionFilter)
  async getKycWithdrawLimit(@Req() req: Request, @Res() res: Response) {
    // get user
    const uid = get(req, 'session.uid', '');

    this.logger.debug(`[User ${uid}] request to get withdraw limit`);

    if (!uid) {
      return res.status(200).json(
        outputSuccessWrapper(
          {
            uid: uid,
            isLimitWithdraw: true,
          },
          false
        )
      );
    }

    const { isLimited } =
      await this.withdrawLimitService.checkLimitAirdropAndKyc(uid);

    return res.status(200).json(
      outputSuccessWrapper(
        {
          uid: uid,
          isLimitWithdraw: isLimited,
        },
        false
      )
    );
  }
}
