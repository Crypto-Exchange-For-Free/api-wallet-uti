import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GasPrice } from '../database/gas_production/entities/GasPrice';
import { Currency } from '../database/gas_production/entities/Currency';
import { toInteger, toLower } from 'lodash';
import { plus, divide, times } from 'number-precision';
import {
  Withdraw,
  WithdrawTrackingStep,
} from 'src/modules/withdraw/models/withdraw.model';
import { WalletService } from './wallet.service';
import { WithdrawTrackingService } from 'src/shared/services/withdraw-tracking.service';

const DEFAULT_GAS_PRICE_TYPE = 3; // 1: low, 2: normal, 3: high
const GAS_NUMBER = 1000000000; // 10^9
const GAS_POINT = 0.008; // admin set number

@Injectable()
export class GasService {
  constructor(
    @InjectRepository(GasPrice, 'gasConnection')
    private readonly gasPriceRepository: Repository<GasPrice>,
    @InjectRepository(Currency, 'gasConnection')
    private readonly gasCurrencyRepository: Repository<Currency>,
    private readonly walletService: WalletService,
    private readonly withdrawTrackingService: WithdrawTrackingService
  ) {}

  async getEthFeeCurrencies() {
    const gasId = toInteger(process.env.GAS_PRICE_ID) || DEFAULT_GAS_PRICE_TYPE;
    const [gasPrice, gasCurrencies] = await Promise.all([
      this.gasPriceRepository.findOne({
        where: {
          id: gasId,
        },
      }),
      this.gasCurrencyRepository.find(),
    ]);

    const result = gasCurrencies.map((gasCurrency) => {
      const limitPrice = times(gasCurrency.gasLimit, gasPrice.price);
      const fee = plus(divide(limitPrice, GAS_NUMBER), GAS_POINT);

      return {
        currency_id: gasCurrency.currencyId,
        fee,
      };
    });

    return result;
  }

  async getEthFeeForWithdraw(withdraw: Withdraw) {
    const gasId = toInteger(process.env.GAS_PRICE_ID) || DEFAULT_GAS_PRICE_TYPE;
    const gasPrice = await this.gasPriceRepository.findOne({
      where: {
        id: gasId,
      },
    });

    if (!gasPrice) {
      await this.withdrawTrackingService.updateWithdrawTracking(
        withdraw.trackingId,
        WithdrawTrackingStep.ethfee.key,
        {
          status: 'error',
          message: `Gas price not found (GAS_ID: ${gasId})`,
        }
      );
      throw new Error('Gas price not found');
    }

    const gasCurrency = await this.gasCurrencyRepository.findOne({
      currencyId: toLower(withdraw.currency.id),
    });

    if (!gasCurrency) {
      await this.withdrawTrackingService.updateWithdrawTracking(
        withdraw.trackingId,
        WithdrawTrackingStep.ethfee.key,
        {
          status: 'error',
          message: `Gas currency not found (CCY: ${withdraw.currency.id})`,
        }
      );
      throw new Error('Gas limit not found');
    }

    const limitPrice = times(gasCurrency.gasLimit, gasPrice.price);

    await this.withdrawTrackingService.updateWithdrawTracking(
      withdraw.trackingId,
      WithdrawTrackingStep.ethfee.key,
      {
        status: 'info',
        message: `limit price: ${limitPrice}, gas number: ${GAS_NUMBER}, gas point: ${GAS_POINT}`,
      }
    );

    return plus(divide(limitPrice, GAS_NUMBER), GAS_POINT);
  }
}
