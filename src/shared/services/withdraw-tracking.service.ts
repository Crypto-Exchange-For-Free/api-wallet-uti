import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Withdraw,
  WithdrawTrackingData,
  WithdrawTrackingStep,
} from 'src/modules/withdraw/models/withdraw.model';
import { toString } from 'lodash';
import { WithdrawTracking } from 'src/shared/database/wallet_production/entities/WithdrawTracking';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class WithdrawTrackingService {
  constructor(
    @InjectRepository(WithdrawTracking, 'walletConnection')
    private readonly withdrawTrackingRepository: Repository<WithdrawTracking>
  ) {}

  async createWithdrawTracking({ memberId, currency, amount }) {
    const withdrawTracking = this.withdrawTrackingRepository.create({
      memberId: toString(memberId),
      currencyId: currency,
      amount: toString(amount),
      withdrawLimit: '',
      ethfee: '',
      transfer: '',
      peatioWithdraw: '',
      otherError: '',
      status: 'processing',
    });

    return await this.withdrawTrackingRepository.insert(withdrawTracking);
  }

  async updateWithdrawTracking(
    trackingId: number,
    key: string,
    data: WithdrawTrackingData,
    status?: string
  ) {
    await this.withdrawTrackingRepository
      .createQueryBuilder('withdrawTracking')
      .update(WithdrawTracking)
      .set(
        status
          ? {
              [key]: () =>
                `CONCAT(${WithdrawTrackingStep[key]['value']},:data, ",")`,
              status: status,
            }
          : {
              [key]: () =>
                `CONCAT(${WithdrawTrackingStep[key]['value']},:data, ",")`,
            }
      )
      .where('tracking_id = :trackingId', { trackingId })
      .setParameter('data', JSON.stringify(data))
      .execute();
  }

  async failWithdrawTracking(trackingId: number, fee: string) {
    return await this.withdrawTrackingRepository.update(
      { trackingId: toString(trackingId) },
      {
        withdrawId: '0',
        fee: fee,
        status: 'failed',
        updatedAt: new Date(),
      }
    );
  }

  async finishWithdrawTracking(
    trackingId: number,
    withdrawId: number,
    fee: string
  ) {
    return await this.withdrawTrackingRepository.update(
      { trackingId: toString(trackingId) },
      {
        withdrawId: toString(withdrawId),
        fee: fee,
        status: 'success',
        updatedAt: new Date(),
      }
    );
  }
}
