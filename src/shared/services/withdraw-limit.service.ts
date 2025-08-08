import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PeatioService } from './peatio.service';
import { minus, times } from 'number-precision';
import { BarongService } from './barong.service';
import { AirdropInfoService } from './airdrop-info.service';
import { WithdrawLimit } from '../database/kyc_production/entities/WithdrawLimit';

interface CheckWithdrawLimitParams {
  trackingId: number;
  memberId: number;
  uid: string;
  amount: number;
  currencyId: string;
}

@Injectable()
export class WithdrawLimitService {
  constructor(
    @InjectRepository(WithdrawLimit, 'kycConnection')
    private readonly withdrawLimitRepository: Repository<WithdrawLimit>,
    private readonly peatioService: PeatioService,
    private readonly barongService: BarongService,
    private readonly airdropInfoService: AirdropInfoService
  ) {}

  async getWithdrawLimitByLevel(level: number) {
    const withdrawLimit = await this.withdrawLimitRepository.findOne({
      where: {
        level: level,
      },
    });

    if (!withdrawLimit) {
      throw new Error(
        'missing withdraw_limit configurations in wallet_production.withdraw_limit'
      );
    }

    return withdrawLimit.limit;
  }

  async checkLimitAirdropAndKyc(uid: string) {
    // get user
    const level = await this.barongService.getUserLevel(uid);

    if (!level) {
      return {
        isLimited: true,
        reason: 'user level not found',
      };
    }

    const isUserInAirdrop = await this.airdropInfoService.hasUserJoinAirdrop(
      uid
    );

    if (isUserInAirdrop && level < 2) {
      return {
        isLimited: true,
        level,
        reason: 'user in airdrop but level < 2',
      };
    }

    return {
      isLimited: false,
      level,
      reason: '',
    };
  }

  // condition limit withdraw
  // 1. user in airdrop but level < 2 (join airdrop but not kyc)
  // 2. withdrawLimit in a day (usd) - totalWithdraws today (usd) - withdraw request (usd) <= 0
  async isWithdrawLimited(params: CheckWithdrawLimitParams) {
    const { uid, currencyId, memberId, amount } = params;

    const { isLimited, level, reason } = await this.checkLimitAirdropAndKyc(
      uid
    );

    if (isLimited)
      return {
        isLimited: isLimited,
        reason: reason,
      };

    const withdrawLimit = await this.getWithdrawLimitByLevel(level);

    const price = await this.peatioService.getCurrencyPrice(currencyId);

    const totalWithdraws = await this.peatioService.getTotalWithdrawByDayUnit(
      1,
      memberId
    );

    const isLimited24h =
      minus(withdrawLimit, totalWithdraws, times(amount, price)) <= 0;

    return {
      isLimited: isLimited24h,
      reason: `withdraw limited in 24h (db_withdraw_limit: ${withdrawLimit}, amount_withdrawed: ${totalWithdraws}, new_withdraw_request: ${amount})`,
    };
  }
}
