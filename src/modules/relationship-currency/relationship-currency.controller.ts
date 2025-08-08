import {
  Controller,
  Req,
  Logger,
  UseFilters,
  Res,
  Get,
  Query,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { toLower } from 'lodash';
import NP from 'number-precision';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import { WalletService } from 'src/shared/services/wallet.service';

import { outputSuccessWrapper } from 'src/shared/http/outputSuccessWrapper';
import { PeatioService } from 'src/shared/services/peatio.service';
import { mapCurrency } from 'src/shared/helpers';

NP.enableBoundaryChecking(false);

@ApiTags('User Relationship Currency API')
@Controller('public/wallet/relation-currency')
export class RelationshipCurrencyController {
  constructor(
    private readonly walletService: WalletService,
    private readonly peaioService: PeatioService,
    private readonly logger: Logger = new Logger(
      RelationshipCurrencyController.name
    )
  ) {}

  @Get('fetch-all-child-currencies')
  @UseFilters(HttpExceptionFilter)
  async getAllChildCurrencies(
    @Req() req: Request,
    @Res() res: Response,
    @Query('removeCache') removeCache: string
  ) {
    const { data, cached } =
      await this.walletService.getAndCacheChildCurrencies(removeCache && removeCache === 'true');

    return res.status(200).json(outputSuccessWrapper(data, cached));
  }

  @Get('fetch-child-currencies')
  @UseFilters(HttpExceptionFilter)
  async getAllChildCurrenciesByCurrency(
    @Req() req: Request,
    @Res() res: Response,
    @Query('currency') currency: string,
    @Query('removeCache') removeCache: string
  ) {
    if (!currency) {
      return res.status(200).json(outputSuccessWrapper([], false));
    }
    const [childCurrencies, allCurrencies, blockchains] = await Promise.all([
      this.walletService.getAndCacheChildCurrencies(removeCache && removeCache === 'true'),
      this.peaioService.getAllCurrencies(),
      this.peaioService.getAllBlockchains(),
    ]);

    const parentCurrecny = allCurrencies?.find(
      ({ id }) => toLower(id) === toLower(currency)
    );
    const blockchain = blockchains?.find(
      ({ key }) => toLower(key) === toLower(parentCurrecny?.blockchainKey)
    );
    const childs = childCurrencies?.data?.filter(
      ({ parent_id }) => toLower(parent_id) === toLower(currency)
    );
    const result = [
      parentCurrecny?.visible && {
        ...mapCurrency(parentCurrecny, blockchain?.name),
        blockchain_name: blockchain?.name || 'Empty Blockchain',
        min_confirmations: blockchain?.minConfirmations,
      },
      ...childs,
    ].filter((item) => item);

    return res
      .status(200)
      .json(outputSuccessWrapper(result, childCurrencies.cached));
  }
}
