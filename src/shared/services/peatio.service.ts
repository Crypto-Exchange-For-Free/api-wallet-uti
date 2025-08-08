import { CACHE_MANAGER, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import { toLower, toNumber, toString, get, keyBy, toUpper, omit } from 'lodash';
import { Accounts } from 'src/shared/database/peatio_production/entities/Accounts';
import { Currencies } from 'src/shared/database/peatio_production/entities/Currencies';
import { Members } from 'src/shared/database/peatio_production/entities/Members';
import { In, Repository } from 'typeorm';
import { Withdraws } from '../database/peatio_production/entities/Withdraws';
import dayjs from 'dayjs';
import { minus, plus, times } from 'number-precision';
import { Request } from 'express';
import {
  WalletWithdrawCCY,
  Withdraw,
} from 'src/modules/withdraw/models/withdraw.model';
import axios from 'axios';
import { Cache } from 'cache-manager';
import {
  GET_PEATIO_BLOCKCHAINS_CACHE_KEY,
  GET_PEATIO_CURRENCIES_CACHE_KEY,
} from '../constants/cacheKey';
import { getTTL } from '../utils/getTTL';
import { Blockchains } from '../database/peatio_production/entities/Blockchains';
import { Deposits } from '../database/peatio_production/entities/Deposits';
import { I18nService } from 'nestjs-i18n';
import { WithdrawStatus } from '../enums/WithdrawStatus';

const CACHE_TIME = getTTL(0.5); // 30 minutes

@Injectable()
export class PeatioService {
  private BASE_URL = 'http://peatio:8000/api/v2';
  constructor(
    private readonly i18n: I18nService,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
    @InjectRepository(Members, 'peatioConnection')
    private readonly membersRepository: Repository<Members>,
    @InjectRepository(Accounts, 'peatioConnection')
    private readonly accountsRepository: Repository<Accounts>,
    @InjectRepository(Currencies, 'peatioConnection')
    private readonly currenciesRepository: Repository<Currencies>,
    @InjectRepository(Withdraws, 'peatioConnection')
    private readonly withdrawsRepository: Repository<Withdraws>,
    @InjectRepository(Deposits, 'peatioConnection')
    private readonly depositsRepository: Repository<Deposits>,
    @InjectRepository(Blockchains, 'peatioConnection')
    private readonly blockchainsRepository: Repository<Blockchains>,
    private readonly logger: Logger = new Logger(PeatioService.name)
  ) {}

  async getMemberIdByUid(uid?: string): Promise<number> {
    if (!uid) {
      throw new Error(this.i18n.t('user.invalid-user'));
    }

    const member = await this.membersRepository.findOne({
      where: { uid: uid },
      select: ['id', 'uid'],
    });

    if (!get(member, 'id', false)) {
      throw new Error(this.i18n.t('user.invalid-user'));
    }

    return toNumber(member.id);
  }

  async getMember(memberId: number) {
    if (!memberId) {
      throw new Error(this.i18n.t('user.invalid-member'));
    }

    const member = await this.membersRepository.findOne({
      id: toString(memberId),
    });

    if (!get(member, 'id', false)) {
      throw new Error(this.i18n.t('user.invalid-member'));
    }

    return member.id;
  }

  async getMemberByUid(uid?: string): Promise<Members> {
    if (!uid) {
      throw new Error(this.i18n.t('user.invalid-user'));
    }

    const member = await this.membersRepository.findOne({ uid: uid });

    if (!get(member, 'id', false)) {
      throw new Error(this.i18n.t('user.invalid-member'));
    }

    return member;
  }

  async getBalance(memberId: number, currencyId: string) {
    if (!memberId) {
      throw new Error(this.i18n.t('user.invalid-member'));
    }

    await this.getCurrency(currencyId, ['id']);

    const wallet = await this.accountsRepository.findOne({
      where: {
        memberId: memberId,
        currencyId: toLower(currencyId),
      },
    });

    if (!wallet) {
      await this.generateWallet(memberId, currencyId);
      return 0;
    }

    return toNumber(wallet.balance);
  }

  async generateWallet(memberId: number, currencyId: string) {
    await this.getMember(memberId);

    const newWallet = new Accounts();
    newWallet.memberId = toString(memberId);
    newWallet.currencyId = currencyId;
    newWallet.balance = '0';
    newWallet.locked = '0';
    newWallet.createdAt = new Date();
    newWallet.updatedAt = new Date();

    const errors = await validate(newWallet);
    if (errors.length > 0) {
      throw new Error(this.i18n.t('peatio.generate-wallet-failed'));
    }

    return await this.accountsRepository.save({ ...newWallet });
  }

  async getAllCurrencies(removeCache: boolean = false) {
    let cachedData: Currencies[] = await this.cacheManager.get(
      GET_PEATIO_CURRENCIES_CACHE_KEY
    );

    if (!cachedData || removeCache) {
      cachedData = await this.currenciesRepository.find();

      await this.cacheManager.set(
        GET_PEATIO_CURRENCIES_CACHE_KEY,
        cachedData,
        CACHE_TIME
      );
    }

    return cachedData;
  }

  async getAllBlockchains(removeCache: boolean = false) {
    let cachedData: Blockchains[] = await this.cacheManager.get(
      GET_PEATIO_BLOCKCHAINS_CACHE_KEY
    );

    if (!cachedData || removeCache) {
      cachedData = await this.blockchainsRepository.find({
        select: [
          'id',
          'key',
          'name',
          'explorerAddress',
          'explorerTransaction',
          'minConfirmations',
        ],
      });

      await this.cacheManager.set(
        GET_PEATIO_BLOCKCHAINS_CACHE_KEY,
        cachedData,
        CACHE_TIME
      );
    }

    return cachedData;
  }

  async getCurrency(currencyId: string, select?: (keyof Currencies)[]) {
    if (!currencyId) {
      throw new Error(this.i18n.t('peatio.invalid-currency'));
    }

    const currency = await this.currenciesRepository.findOne({
      where: { id: toLower(currencyId) },
      select: select,
    });

    if (!currency) {
      throw new Error(this.i18n.t('peatio.invalid-currency'));
    }

    return currency;
  }

  async increaseBalance(memberId: number, currencyId: string, amount: number) {
    if (!amount) {
      throw new Error(this.i18n.t('peatio.invalid-amount'));
    }

    const balance = await this.getBalance(memberId, toLower(currencyId));

    await this.accountsRepository.increment(
      { memberId: toString(memberId), currencyId: toLower(currencyId) },
      'balance',
      toNumber(amount)
    );

    await this.accountsRepository.update(
      { memberId: toString(memberId), currencyId: toLower(currencyId) },
      {
        updatedAt: new Date(),
      }
    );

    const newBalance = await this.getBalance(memberId, toLower(currencyId));

    return { before: balance, after: newBalance };
  }

  async decreaseBalance(memberId: number, currencyId: string, amount: number) {
    if (!amount) {
      throw new Error(this.i18n.t('peatio.invalid-amount'));
    }

    const balance = await this.getBalance(memberId, toLower(currencyId));

    if (toNumber(balance) < toNumber(amount)) {
      throw new Error(
        this.i18n.t('wallet.insufficient-balance', {
          args: {
            currency: toUpper(currencyId),
            balance: balance.toFixed(4),
            more_balance: minus(amount, balance).toFixed(4),
          },
        })
      );
    }

    await this.accountsRepository.decrement(
      { memberId: toString(memberId), currencyId: toLower(currencyId) },
      'balance',
      toNumber(amount)
    );

    await this.accountsRepository.update(
      { memberId: toString(memberId), currencyId: toLower(currencyId) },
      {
        updatedAt: new Date(),
      }
    );

    const newBalance = await this.getBalance(memberId, toLower(currencyId));

    return { before: balance, after: newBalance };
  }

  async getIconCurrencies() {
    return await this.currenciesRepository.find({ select: ['id', 'iconUrl'] });
  }

  async peatioWithdraw(withdraw: Withdraw, req: Request) {
    const { uid, currency, amount, otp, beneficiaryId } = withdraw;
    const withdrawBody: WalletWithdrawCCY = {
      uid,
      fee: currency.withdrawFee,
      amount: toString(amount),
      currency: toLower(currency.id),
      otp: otp,
      beneficiary_id: beneficiaryId,
    };
    this.logger.debug(
      'Processing peatio withdraw request',
      JSON.stringify(withdrawBody)
    );

    try {
      const response = await axios.post(
        `${this.BASE_URL}/account/withdraws`,
        {
          ...withdrawBody,
        },
        {
          headers: {
            ...omit(req.headers, ['content-length']),
            'content-type': 'application/json',
            'x-envoy-original-path': '/api/v2/peatio/market/orders',
          },
        }
      );
      this.logger.debug(
        'Response data peatio withdraw request',
        JSON.stringify(response.data)
      );

      return response.data.id || 0;
    } catch (error) {
      this.logger.error(
        `Error  peatio withdraw request`,
        JSON.stringify(error)
      );
      return 0;
    }
  }

  async switchBalance(
    memberId: number,
    fromCurrency: string,
    toCurrency: string,
    amount: number
  ) {
    const { before: beforeParentBalance, after: beforeChildBalance } =
      await this.decreaseBalance(memberId, fromCurrency, amount);
    const { before: afterParentBalance, after: afterChildBalance } =
      await this.increaseBalance(memberId, toCurrency, amount);

    return {
      beforeParentBalance,
      beforeChildBalance,
      afterParentBalance,
      afterChildBalance,
    };
  }

  async getCurrencyPrice(currencyId: string) {
    const { price } = await this.getCurrency(currencyId, ['price']);
    return price;
  }

  async getCurrencyPrices() {
    const prices = await this.currenciesRepository.find({
      select: ['id', 'price'],
    });
    return keyBy(prices, 'id');
  }

  async getTotalWithdrawByDayUnit(timeRangeUnit = 1, memberId: number) {
    const todayStart = dayjs().startOf('day').toDate();
    const todayEnd = dayjs().add(timeRangeUnit, 'day').endOf('day').toDate();

    const result = await this.withdrawsRepository
      .createQueryBuilder('withdraws')
      .select([
        'withdraws.member_id',
        'withdraws.currency_id',
        'SUM(withdraws.amount) AS total_amount',
      ])
      .where('withdraws.member_id = :memberId', { memberId })
      .andWhere('withdraws.aasm_state IN (:...aasm_states)', {
        aasm_states: ['succeed', 'skipped'],
      })
      .andWhere('withdraws.created_at BETWEEN :start AND :end', {
        start: todayStart,
        end: todayEnd,
      })
      .groupBy('withdraws.currency_id')
      .getRawMany();

    const withdraws = result as { currency_id: string; total_amount: number }[];
    const prices = await this.getCurrencyPrices();

    const totalAmount = withdraws.reduce((prev, cur) => {
      return plus(
        prev,
        times(prices[cur['currency_id']].price || 0, cur.total_amount)
      );
    }, 0);

    return totalAmount;
  }

  async getWithdraws(memberId: number, currencies: string[]) {
    const result = await this.withdrawsRepository
      .createQueryBuilder('withdraws')
      .select([
        'id',
        'currency_id',
        'type',
        'amount',
        'fee',
        'txid',
        'rid',
        'aasm_state',
        'created_at',
        'updated_at',
      ])
      .where('withdraws.member_id = :memberId', { memberId })
      .andWhere('withdraws.currency_id IN (:...currencies)', {
        currencies,
      })
      .orderBy('created_at', 'DESC')
      .getRawMany();

    return result;
  }

  async getDeposits(memberId: number, currencies: string[]) {
    const result = await this.depositsRepository
      .createQueryBuilder('deposits')
      .select([
        'id',
        'currency_id',
        'type',
        'amount',
        'fee',
        'txid',
        'aasm_state',
        'created_at',
        'updated_at',
      ])
      .where('deposits.member_id = :memberId', { memberId })
      .andWhere('deposits.currency_id IN (:...currencies)', {
        currencies,
      })
      .orderBy('created_at', 'DESC')
      .getRawMany();

    return result;
  }

  async deleteBeneficiary(id: string, req: Request) {
    return await axios.delete(`${this.BASE_URL}/account/beneficiaries/${id}`, {
      headers: {
        ...omit(req.headers, ['content-length']),
        'content-type': 'application/json',
        'x-envoy-original-path': '/api/v2/peatio/market/orders',
      },
    });
  }

  /**
   * Checks if a withdrawal is currently in progress for a given member and request ID.
   *
   * @param rid - The request ID of the withdrawal.
   * @param memberId - The ID of the member whose withdrawal status is being checked.
   * @returns A boolean indicating whether the withdrawal is in progress.
   */
  async isWithdrawing(rid: string, memberId: string) {
    const data = await this.withdrawsRepository.findOne({
      where: {
        memberId,
        aasmState: In([
          WithdrawStatus.ACCEPTED,
          WithdrawStatus.PREPARED,
          WithdrawStatus.PROCESSING,
          WithdrawStatus.SKIPPED,
        ]),
        rid,
      },
      select: ['id'],
    });
    return Boolean(data);
  }
}
