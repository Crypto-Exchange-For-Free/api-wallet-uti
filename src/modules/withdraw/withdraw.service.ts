import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PeatioService } from 'src/shared/services/peatio.service';
import { WalletService } from 'src/shared/services/wallet.service';
import { WithdrawLimitService } from 'src/shared/services/withdraw-limit.service';
import { toLower, toNumber, toString, toUpper } from 'lodash';
import { GasService } from 'src/shared/services/gas.service';
import { Withdraw, WithdrawTrackingStep } from './models/withdraw.model';
import { Request } from 'express';
import { WithdrawTrackingService } from '../../shared/services/withdraw-tracking.service';
import { I18nService } from 'nestjs-i18n';
import { outputErrorWrapper } from 'src/shared/http/outputSuccessWrapper';

@Injectable()
export class WithdrawService {
  constructor(
    private readonly i18n: I18nService,
    private readonly logger: Logger = new Logger(WithdrawService.name),
    private readonly peatioService: PeatioService,
    private readonly withdrawLimitService: WithdrawLimitService,
    private readonly withdrawTrackingService: WithdrawTrackingService,
    private readonly walletService: WalletService,
    private readonly gasService: GasService
  ) {}

  async checkWithdrawLimit(withdraw: Withdraw) {
    const { memberId, uid, currency, amount, trackingId } = withdraw;
    const { isLimited: isLimitWithdraw, reason } =
      await this.withdrawLimitService.isWithdrawLimited({
        trackingId,
        uid: uid,
        memberId: memberId,
        currencyId: toLower(currency.id),
        amount: amount,
      });

    if (isLimitWithdraw) {
      await this.withdrawTrackingService.updateWithdrawTracking(
        trackingId,
        WithdrawTrackingStep.withdrawLimit.key,
        { status: 'error', message: `withdraw is limited because ${reason}` }
      );

      this.logger.debug(`withdraw is limited because ${reason}`);
      throw new BadRequestException(
        outputErrorWrapper(this.i18n.t('withdraw.withdraw-limit-title'))
      );
    }

    await this.withdrawTrackingService.updateWithdrawTracking(
      trackingId,
      WithdrawTrackingStep.withdrawLimit.key,
      { status: 'success', message: `passed checking withdraw limit` }
    );
    this.logger.debug(`passed checking withdraw limit`);
    return true;
  }

  async processCyyWithdraw(withdraw: Withdraw, req: Request) {
    const { memberId, currency, amount, trackingId } = withdraw;

    let fee: string = '';

    // get parent currency
    const parentCurrency = await this.walletService.getParentCurrency(
      currency.id
    );

    if (toNumber(currency.withdrawFee) === 0) {
      await this.withdrawTrackingService.updateWithdrawTracking(
        trackingId,
        WithdrawTrackingStep.ethfee.key,
        {
          status: 'info',
          message: `Use ETH fee because withraw fee is 0`,
        }
      );
      this.logger.debug(`Use ETH fee because withraw fee is 0`);
      fee = await this.useEthFee(withdraw);
    }

    let peatioWithdrawId = 0;

    if (!parentCurrency) {
      this.logger.debug(
        `Transfer is skipped because ${toUpper(
          currency.id
        )} is not child currency`
      );
      await this.withdrawTrackingService.updateWithdrawTracking(
        trackingId,
        WithdrawTrackingStep.transfer.key,
        {
          status: 'skipped',
          message: `Transfer is skipped because ${toUpper(
            currency.id
          )} is not child currency`,
        }
      );
      this.logger.debug(`processing peatioWithdraw`);
      peatioWithdrawId = await this.peatioService.peatioWithdraw(withdraw, req);
    } else {
      this.logger.debug(
        `switch balance from parent currency to child currency`
      );
      // switch balance from parent currency to child currency
      const balanceResult = await this.peatioService.switchBalance(
        memberId,
        parentCurrency.id,
        currency.id,
        amount
      );
      await this.withdrawTrackingService.updateWithdrawTracking(
        trackingId,
        WithdrawTrackingStep.transfer.key,
        {
          status: 'success',
          message: `switch balance from ${toUpper(
            parentCurrency.id
          )} (parent) to ${toUpper(currency.id)} (child) success,
          parent before: ${balanceResult.beforeParentBalance}  ${
            parentCurrency.id
          },
          parent after: ${balanceResult.afterParentBalance} ${
            parentCurrency.id
          },
          child before: ${balanceResult.beforeChildBalance} ${currency.id},
          child after: ${balanceResult.afterChildBalance} ${currency.id},
      `,
        }
      );

      const transferTrackingSaved =
        await this.walletService.createTransferBalanceHistory(
          parentCurrency,
          withdraw,
          balanceResult
        );
      this.logger.debug(`process peatio withdraw`);
      peatioWithdrawId = await this.peatioService.peatioWithdraw(withdraw, req);
      this.logger.log(`peatioWithdrawId: ${peatioWithdrawId}`);

      if (!peatioWithdrawId) {
        this.logger.debug(`Empty peatioWithdrawId, start to refund`);

        await this.peatioService.switchBalance(
          memberId,
          currency.id,
          parentCurrency.id,
          amount
        );

        await this.withdrawTrackingService.updateWithdrawTracking(
          trackingId,
          WithdrawTrackingStep.transfer.key,
          {
            status: 'success',
            message: `peatio withdraw is returning empty withdraw id,
            refund balance from ${toUpper(currency.id)} (child) to ${toUpper(
              parentCurrency.id
            )} (parent) success,
            child before: ${balanceResult.beforeChildBalance} ${currency.id},
            child after: ${balanceResult.afterChildBalance} ${currency.id},
            parent before: ${balanceResult.beforeParentBalance}  ${
              parentCurrency.id
            },
            parent after: ${balanceResult.afterParentBalance} ${
              parentCurrency.id
            },
          'error'
        `,
          }
        );

        throw new BadRequestException(
          outputErrorWrapper(this.i18n.t('otp.expired-otp'))
        );
      }

      await this.withdrawTrackingService.updateWithdrawTracking(
        trackingId,
        WithdrawTrackingStep.peatioWithdraw.key,
        {
          status: 'success',
          message: `peatio withdraw id: ${peatioWithdrawId}`,
        },
        'success'
      );

      await this.walletService.updateTransferBalance(
        transferTrackingSaved.id,
        toString(peatioWithdrawId),
        'waiting'
      );

      await this.withdrawTrackingService.updateWithdrawTracking(
        trackingId,
        WithdrawTrackingStep.transfer.key,
        {
          status: 'success',
          message: `
         updated peatio withdraw id to transfer tracking success,
      `,
        }
      );
    }

    if (!peatioWithdrawId) {
      await this.withdrawTrackingService.failWithdrawTracking(
        trackingId,
        fee || `${currency.withdrawFee} ${toUpper(currency.id)}`
      );

      throw new BadRequestException(
        outputErrorWrapper(this.i18n.t('otp.expired-otp'))
      );
    }

    await this.withdrawTrackingService.finishWithdrawTracking(
      withdraw.trackingId,
      peatioWithdrawId,
      fee || `${currency.withdrawFee} ${toUpper(currency.id)}`
    );
  }

  async useEthFee(withdraw: Withdraw) {
    const ethFee = await this.gasService.getEthFeeForWithdraw(withdraw);
    const { memberId } = withdraw;
    const userEthBalance = await this.peatioService.getBalance(memberId, 'eth');

    if (userEthBalance < ethFee) {
      await this.withdrawTrackingService.updateWithdrawTracking(
        withdraw.trackingId,
        WithdrawTrackingStep.ethfee.key,
        {
          status: 'error',
          message: `insufficient eth balance to pay eth fee (current_eth_balance: ${userEthBalance}, eth_fee_need_to_pay: ${ethFee})`,
        }
      );
      throw new BadRequestException(
        outputErrorWrapper(this.i18n.t('withdraw.insufficient-eth-balance'))
      );
    }

    const { before, after } = await this.peatioService.decreaseBalance(
      memberId,
      'eth',
      ethFee
    );

    await this.withdrawTrackingService.updateWithdrawTracking(
      withdraw.trackingId,
      WithdrawTrackingStep.ethfee.key,
      {
        status: 'success',
        message: `decrease ETH balance success (before: ${before}, after: ${after})`,
      }
    );

    return `${ethFee} ETH`;
  }
}
