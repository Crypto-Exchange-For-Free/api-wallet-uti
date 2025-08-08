import {
  Controller,
  Req,
  Post,
  Body,
  Logger,
  UseFilters,
  BadRequestException,
  Res,
  Get,
  Query,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { WithdrawService } from './withdraw.service';
import { get, keyBy, toLower, toNumber, toUpper } from 'lodash';
import { WithdrawCCYBodyDto } from './dto/withdraw.dto';
import { Withdraw, WithdrawTrackingStep } from './models/withdraw.model';
import { PeatioService } from 'src/shared/services/peatio.service';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import { WithdrawTrackingService } from '../../shared/services/withdraw-tracking.service';
import { WalletService } from 'src/shared/services/wallet.service';
import { formatNumber } from 'src/shared/utils/formatNumber';
import {
  outputErrorWrapper,
  outputSuccessWrapper,
} from 'src/shared/http/outputSuccessWrapper';
import { I18n, I18nContext, I18nValidationExceptionFilter } from 'nestjs-i18n';

@ApiTags('User Withdraw API')
@Controller('user/wallet/withdraw')
export class WithdrawController {
  constructor(
    private readonly withdrawService: WithdrawService,
    private readonly peatioService: PeatioService,
    private readonly withdrawTrackingService: WithdrawTrackingService,
    private readonly walletService: WalletService,
    private readonly logger: Logger = new Logger(WithdrawController.name)
  ) {}

  @Post()
  @UseFilters(new I18nValidationExceptionFilter({ detailedErrors: false }))
  async ccyWithdraw(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: WithdrawCCYBodyDto,
    @I18n() i18n: I18nContext
  ) {
    // get user
    const uid = get(req, 'session.uid', '');
    const role = get(req, 'session.role', '');

    if (role === 'broker' || role === 'compliance') {
      const origin = req.get('origin');
      let contactEmail = 'administrator';

      if (origin?.includes('financex')) {
        contactEmail = 'support@financex.trade';
      }

      if (origin?.includes('bitxonex')) {
        contactEmail = 'help@bitxonex.com';
      }

      throw new BadRequestException(
        i18n.t('withdraw.broker-not-allowed', {
          args: {
            email: contactEmail,
          },
        })
      );
    }

    const { currency, amount, otp, beneficiary_id } = body;
    const memberId = await this.peatioService.getMemberIdByUid(uid);
    this.logger.debug(
      `[MemberID: ${memberId}] User ${uid} request to withdraw ${
        body.amount
      } ${toUpper(body.currency)}`
    );
    const currencyObj = await this.peatioService.getCurrency(currency);

    if (!currencyObj) {
      throw new BadRequestException(i18n.t('withdraw.invalid-currency'));
    }

    const insertResult =
      await this.withdrawTrackingService.createWithdrawTracking({
        memberId,
        currency: currencyObj?.id?.toLowerCase(),
        amount,
      });
    const transferId = insertResult.raw.insertId;
    const withdrawObj = new Withdraw(
      toNumber(transferId),
      uid,
      memberId,
      currencyObj,
      amount,
      otp,
      beneficiary_id
    );

    try {
      // STEPS
      // checking withdraw limnit
      this.logger.debug(`checking withdraw limnit`);
      await this.withdrawService.checkWithdrawLimit(withdrawObj);

      // process withdraw
      this.logger.debug(`process withdraw`);
      await this.withdrawService.processCyyWithdraw(withdrawObj, req);

      const output = {
        status: i18n.t('withdraw.withdraw-success-title'),
        message: i18n.t('withdraw.withdraw-success-message'),
      };

      return res.status(200).json(outputSuccessWrapper(output, false));
    } catch (error) {
      this.logger.error({
        uid,
        withdraw_body: body,
        error: error,
      });
      let message = error?.response || error?.message || 'Error';

      await this.withdrawTrackingService.updateWithdrawTracking(
        withdrawObj.trackingId,
        WithdrawTrackingStep.otherError.key,
        { status: 'error', message: message },
        'error'
      );
      throw new BadRequestException(message);
    }
  }

  @ApiQuery({
    name: 'id',
    type: String,
    description: 'A withdraw id. Optional',
    required: false,
  })
  @Get('withdraw-history')
  @UseFilters(HttpExceptionFilter)
  async getWithdrawHistory(
    @Req() req: Request,
    @Res() res: Response,
    @Query('currency') currency: string,
    @Query('id') id?: string
  ) {
    try {
      const uid = get(req, 'session.uid', '');
      const [peatioCurrencies, peatioBlockchains, memberId, { data }] =
        await Promise.all([
          this.peatioService.getAllCurrencies(),
          this.peatioService.getAllBlockchains(),
          this.peatioService.getMemberIdByUid(uid),
          this.walletService.getAndCacheChildCurrencies(),
        ]);

      const currenciesObj = keyBy(peatioCurrencies, 'id');
      const blockchainsObj = keyBy(peatioBlockchains, 'key');

      const childCurrencies = data.filter(
        ({ parent_id }) => toLower(parent_id) === toLower(currency)
      );
      const currencies = childCurrencies
        .map(({ id }) => toLower(id))
        .concat(toLower(currency));

      const withdraws = await this.peatioService.getWithdraws(
        memberId,
        currencies
      );

      let result = withdraws.map((withdraw) => {
        const currency = currenciesObj[withdraw.currency_id];
        const blockchain = blockchainsObj[currency.blockchainKey];

        const blockchainAddress = blockchain.explorerTransaction;

        return {
          ...withdraw,
          amount: formatNumber(withdraw.amount, {
            precision: currency.precision,
          }),
          type: blockchain?.name || 'Empty Blockchain',
          state: withdraw.aasm_state,
          txid: withdraw.txid,
          blockchain_txid: withdraw.txid
            ? blockchainAddress.replace('#{txid}', withdraw.txid)
            : '',
        };
      });

      if (id) {
        result = result.filter((withdraw) => withdraw.id === id);
      }

      return res.status(200).json(outputSuccessWrapper(result, false));
    } catch (error) {
      this.logger.error(error);
      throw new BadRequestException(error?.message || 'Error');
    }
  }
}
