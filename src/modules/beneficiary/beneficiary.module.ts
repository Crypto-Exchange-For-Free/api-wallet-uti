import { CacheModule, Logger, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WithdrawLimit } from 'src/shared/database/kyc_production/entities/WithdrawLimit';
import { Blockchains } from 'src/shared/database/peatio_production/entities/Blockchains';
import { Deposits } from 'src/shared/database/peatio_production/entities/Deposits';
import { Withdraws } from 'src/shared/database/peatio_production/entities/Withdraws';
import { ChildCurrencies } from 'src/shared/database/wallet_production/entities/ChildCurrencies';
import { TransferTracking } from 'src/shared/database/wallet_production/entities/TransferTracking';
import { WithdrawTracking } from 'src/shared/database/wallet_production/entities/WithdrawTracking';
import { WalletService } from 'src/shared/services/wallet.service';
import { Accounts } from '../../shared/database/peatio_production/entities/Accounts';
import { Currencies } from '../../shared/database/peatio_production/entities/Currencies';
import { Members } from '../../shared/database/peatio_production/entities/Members';
import { PeatioService } from '../../shared/services/peatio.service';
import { BeneficiaryController } from './beneficiary.controller';

@Module({
  imports: [
    CacheModule.register(),
    // FirebaseModule,
    TypeOrmModule.forFeature(
      [ChildCurrencies, WithdrawTracking, TransferTracking],
      'walletConnection'
    ),
    TypeOrmModule.forFeature([WithdrawLimit], 'kycConnection'),
    TypeOrmModule.forFeature(
      [Members, Accounts, Currencies, Withdraws, Blockchains, Deposits],
      'peatioConnection'
    ),
  ],
  controllers: [BeneficiaryController],
  providers: [WalletService, PeatioService, Logger],
})
export class BeneficiaryModule {}
