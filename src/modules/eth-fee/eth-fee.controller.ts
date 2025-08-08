import { GET_ETH_FEE_ALL_CURRENCIES_CACHE_KEY } from './../../shared/constants/cacheKey';
import {
  Controller,
  Req,
  Logger,
  UseFilters,
  Res,
  Get,
  CACHE_MANAGER,
  Inject,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags } from '@nestjs/swagger';
import NP from 'number-precision';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import { outputSuccessWrapper } from 'src/shared/http/outputSuccessWrapper';
import { GasService } from 'src/shared/services/gas.service';
import { Cache } from 'cache-manager';

NP.enableBoundaryChecking(false);

@ApiTags('User Eth Fee API')
@Controller('user/wallet/eth-fee')
export class EthFeeController {
  constructor(
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
    private readonly gasService: GasService,
    private readonly logger: Logger = new Logger(EthFeeController.name)
  ) {}

  @Get('')
  @UseFilters(HttpExceptionFilter)
  async getEthFeeAllCurrecnies(@Req() req: Request, @Res() res: Response) {
    let cachedData = await this.cacheManager.get(
      GET_ETH_FEE_ALL_CURRENCIES_CACHE_KEY
    );
    let cached = true;
    if (!cachedData) {
      const result = await this.gasService.getEthFeeCurrencies();

      cachedData = result;
      // save to cache
      await this.cacheManager.set(
        GET_ETH_FEE_ALL_CURRENCIES_CACHE_KEY,
        result,
        20 // 20 SECONDS
      );
      cached = false;
    }

    return res.status(200).json(outputSuccessWrapper(cachedData, cached));
  }
}
