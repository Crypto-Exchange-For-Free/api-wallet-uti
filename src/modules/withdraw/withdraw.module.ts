import { Module, Logger } from '@nestjs/common';
import { WithdrawService } from './withdraw.service';
import { WithdrawController } from './withdraw.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PeatioService } from '../../shared/services/peatio.service';
import { Members } from '../../shared/database/peatio_production/entities/Members';
import { Accounts } from '../../shared/database/peatio_production/entities/Accounts';
import { Currencies } from '../../shared/database/peatio_production/entities/Currencies';
import { ChildCurrencies } from 'src/shared/database/wallet_production/entities/ChildCurrencies';
import { WalletService } from 'src/shared/services/wallet.service';
import { Withdraws } from 'src/shared/database/peatio_production/entities/Withdraws';
import { WithdrawLimitService } from 'src/shared/services/withdraw-limit.service';
import { Users } from 'src/shared/database/barong_production/entities/Users';
import { User } from 'src/shared/database/airdrop_info_production/entities/User';
import { AirdropInfoService } from 'src/shared/services/airdrop-info.service';
import { BarongService } from 'src/shared/services/barong.service';
import { GasPrice } from 'src/shared/database/gas_production/entities/GasPrice';
import { GasService } from 'src/shared/services/gas.service';
import { Currency } from 'src/shared/database/gas_production/entities/Currency';
import { TransferTracking } from 'src/shared/database/wallet_production/entities/TransferTracking';
import { EthWithdraws } from 'src/shared/database/fee_production/entities/EthWithdraws';
import { FailedWithdraws } from 'src/shared/database/fee_production/entities/FailedWithdraws';
import { WithdrawTracking } from 'src/shared/database/wallet_production/entities/WithdrawTracking';
import { WithdrawTrackingService } from '../../shared/services/withdraw-tracking.service';
import { WithdrawLimit } from 'src/shared/database/kyc_production/entities/WithdrawLimit';
import { Blockchains } from 'src/shared/database/peatio_production/entities/Blockchains';
import { Deposits } from 'src/shared/database/peatio_production/entities/Deposits';

@Module({
  imports: [
    // FirebaseModule,
    TypeOrmModule.forFeature(
      [ChildCurrencies, WithdrawTracking, TransferTracking],
      'walletConnection'
    ),
    TypeOrmModule.forFeature(
      [Members, Accounts, Currencies, Withdraws, Blockchains, Deposits],
      'peatioConnection'
    ),
    TypeOrmModule.forFeature([Users], 'barongConnection'),
    TypeOrmModule.forFeature([User], 'airdropInfoConnection'),
    TypeOrmModule.forFeature([GasPrice, Currency], 'gasConnection'),
    TypeOrmModule.forFeature([EthWithdraws, FailedWithdraws], 'feeConnection'),
    TypeOrmModule.forFeature([WithdrawLimit], 'kycConnection'),
  ],
  controllers: [WithdrawController],
  providers: [
    WithdrawService,
    WalletService,
    PeatioService,
    WithdrawLimitService,
    BarongService,
    AirdropInfoService,
    GasService,
    WithdrawTrackingService,
    Logger,
  ],
})
export class WithdrawModule {}
