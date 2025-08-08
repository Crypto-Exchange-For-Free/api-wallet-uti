import {
  Controller,
  Req,
  Logger,
  UseFilters,
  Res,
  Get,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import NP from 'number-precision';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import { outputSuccessWrapper } from 'src/shared/http/outputSuccessWrapper';
import { WalletService } from 'src/shared/services/wallet.service';
import { PeatioService } from 'src/shared/services/peatio.service';
import { get, keyBy, toLower } from 'lodash';
import { formatNumber } from 'src/shared/utils/formatNumber';

NP.enableBoundaryChecking(false);

@ApiTags('User Deposit API')
@Controller('user/wallet/deposit')
export class DepositController {
  constructor(
    private readonly walletService: WalletService,
    private readonly peatioService: PeatioService,
    private readonly logger: Logger = new Logger(DepositController.name)
  ) {}

  @ApiQuery({
    name: 'id',
    type: String,
    description: 'A withdraw id. Optional',
    required: false,
  })
  @Get('deposit-history')
  @UseFilters(HttpExceptionFilter)
  async getWithdrawHistory(
    @Req() req: Request,
    @Res() res: Response,
    @Query('currency') currency: string,
    @Query('id') id: string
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

      const deposits = await this.peatioService.getDeposits(
        memberId,
        currencies
      );

      let result = deposits.map((deposit) => {
        const currency = currenciesObj[deposit.currency_id];
        const blockchain = blockchainsObj[currency.blockchainKey];

        const blockchainAddress = blockchain.explorerTransaction;

        return {
          ...deposit,
          amount: formatNumber(deposit.amount, {
            precision: currency.precision,
          }),
          type: blockchain?.name || 'Empty Blockchain',
          state: deposit.aasm_state,
          blockchain_txid: deposit.txid
            ? blockchainAddress.replace('#{txid}', deposit.txid)
            : '',
        };
      });

      if (id) {
        result = result.filter((deposit) => deposit.id === id);
      }

      return res.status(200).json(outputSuccessWrapper(result, false));
    } catch (error) {
      this.logger.error(error);
      throw new BadRequestException(error?.message || 'Error');
    }
  }
}
