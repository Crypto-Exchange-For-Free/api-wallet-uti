import { CACHE_MANAGER, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PeatioService } from './peatio.service';
import { Currencies } from '../database/peatio_production/entities/Currencies';
import { ChildCurrencies } from '../database/wallet_production/entities/ChildCurrencies';
import { TransferTracking } from '../database/wallet_production/entities/TransferTracking';
import {
  IChildCurrency,
  Withdraw,
} from 'src/modules/withdraw/models/withdraw.model';
import { validate } from 'class-validator';
import { keyBy, toLower } from 'lodash';
import { GET_ALL_CHILD_CURRENCIES_CACHE_KEY } from '../constants/cacheKey';
import { Cache } from 'cache-manager';
import { getTTL } from '../utils/getTTL';
import { mapCurrency } from '../helpers';
import { UpdateChildCurrencyDto } from 'src/modules/relationship-currency/dto/update-currency.dto';

const CACHE_TIME = getTTL(0.5); // 30 minutes

@Injectable()
export class WalletService {
  logger: Logger = new Logger(WalletService.name);

  constructor(
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
    @InjectRepository(ChildCurrencies, 'walletConnection')
    private readonly walletChildCurrenciesRepository: Repository<ChildCurrencies>,
    @InjectRepository(TransferTracking, 'walletConnection')
    private readonly transferTrackingRepository: Repository<TransferTracking>,
    private readonly peatioService: PeatioService
  ) {}

  async adminGetChildCurrencies() {
    return await this.walletChildCurrenciesRepository.find();
  }

  async adminCreateChildCurrencies(parentId: string, childIds: string[]) {
    for (let i = 0; i < childIds.length; i++) {
      const childId = toLower(childIds[i]);

      const childCurrency = new ChildCurrencies();
      childCurrency.parentId = toLower(parentId);
      childCurrency.childId = childId;
      const errors = await validate(childCurrency);

      if (errors.length > 0) {
        this.logger.error(
          'Error validating create childCurrency: ',
          JSON.stringify(childCurrency)
        );
        this.logger.error(errors);
        throw new Error('childCurrency validation error');
      }

      await this.walletChildCurrenciesRepository.save(childCurrency);
    }
  }

  async adminDeleteChildCurrencies(parentId: string) {
    return await this.walletChildCurrenciesRepository.delete({
      parentId: parentId,
    });
  }

  async adminUpdateChildCurrencies(updateDto: UpdateChildCurrencyDto) {
    for (let i = 0; i < updateDto.removedIds.length; i++) {
      const removedId = updateDto.removedIds[i];
      await this.walletChildCurrenciesRepository.delete({
        id: removedId,
      });
    }

    return await this.adminCreateChildCurrencies(
      updateDto.parent_id,
      updateDto.newChilds
    );
  }

  async getAndCacheChildCurrencies(removeCache: boolean = false) {
    let cachedData: IChildCurrency[] = await this.cacheManager.get(
      GET_ALL_CHILD_CURRENCIES_CACHE_KEY
    );
    let cached = true;
    if (!cachedData || removeCache) {
      const [parentCurrencies, childCurrencies, peatioBlockchains] =
        await Promise.all([
          this.peatioService.getAllCurrencies(removeCache),
          this.getAllChildCurrencies(),
          this.peatioService.getAllBlockchains(removeCache),
        ]);
      const blockchainsObj = keyBy(peatioBlockchains, 'key');

      const parentCurrenciesObj = keyBy(parentCurrencies, 'id');
      const result: IChildCurrency[] = childCurrencies
        .filter(({ parentId, childId }) => parentId && childId)
        .map((childCurrency) => {
          const { parentId, childId } = childCurrency;
          const parentCurrency = parentCurrenciesObj[parentId];
          const childCurrencyObj = parentCurrenciesObj[childId];
          const blockchain = blockchainsObj[childCurrencyObj.blockchainKey];

          if (parentCurrency && Boolean(childCurrencyObj.visible)) {
            return {
              ...mapCurrency(
                { ...childCurrencyObj, id: childId, parentId: parentId },
                blockchain?.name
              ),
              min_confirmations: blockchain?.minConfirmations,
            };
          }

          return null;
        })
        .filter((currency) => currency);
      cachedData = result;
      // save to cache
      await this.cacheManager.set(
        GET_ALL_CHILD_CURRENCIES_CACHE_KEY,
        result,
        CACHE_TIME
      );
      cached = false;
    }

    return {
      data: cachedData,
      cached: cached,
    };
  }

  async getAllChildCurrencies(select?: (keyof ChildCurrencies)[]) {
    if (select && select.length) {
      return await this.walletChildCurrenciesRepository.find({
        select: select,
      });
    }

    return await this.walletChildCurrenciesRepository.find();
  }

  async getParentCurrency(currency: string): Promise<Currencies | false> {
    if (!currency) {
      return false;
    }

    const childCurrency = await this.walletChildCurrenciesRepository.findOne({
      where: { childId: currency },
    });

    if (!childCurrency) {
      return false;
    }

    return await this.peatioService.getCurrency(childCurrency.parentId);
  }

  async createTransferBalanceHistory(
    parentCurrency: Currencies,
    withdraw: Withdraw,
    {
      beforeParentBalance,
      beforeChildBalance,
      afterParentBalance,
      afterChildBalance,
    }
  ) {
    const transferTracking = new TransferTracking();
    transferTracking.currencyId = withdraw.currency.id;
    transferTracking.memberId = withdraw.memberId.toString();
    transferTracking.amount = withdraw.amount.toString();
    transferTracking.parentBalance = beforeParentBalance;
    transferTracking.newParentBalance = afterParentBalance;
    transferTracking.childBalance = beforeChildBalance;
    transferTracking.newChildBalance = afterChildBalance;
    transferTracking.parentCurrency = parentCurrency.id;
    transferTracking.childCurrency = withdraw.currency.id;
    transferTracking.status = 'pending';
    transferTracking.fee = withdraw.currency.withdrawFee;
    transferTracking.completedAt = new Date();

    const errors = await validate(transferTracking);

    if (errors.length > 0) {
      this.logger.error(
        'Error validating transferTracking: ',
        JSON.stringify(transferTracking)
      );
      this.logger.error(errors);
      throw new Error('transferTracking validation error');
    }

    return await this.transferTrackingRepository.save(transferTracking);
  }

  async updateTransferBalance(
    transferId: string,
    withdrawId?: string,
    status?: string
  ) {
    if (!withdrawId) {
      return await this.transferTrackingRepository.update(
        { id: transferId },
        { status: status }
      );
    }

    return await this.transferTrackingRepository.update(
      { id: transferId },
      { withdrawId: withdrawId, status: status }
    );
  }
}
