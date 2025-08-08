import { Module, Logger } from '@nestjs/common';
import { DepositController } from './deposit.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PeatioService } from '../../shared/services/peatio.service';
import { Members } from '../../shared/database/peatio_production/entities/Members';
import { Accounts } from '../../shared/database/peatio_production/entities/Accounts';
import { Currencies } from '../../shared/database/peatio_production/entities/Currencies';
import { ChildCurrencies } from 'src/shared/database/wallet_production/entities/ChildCurrencies';
import { WalletService } from 'src/shared/services/wallet.service';
import { Withdraws } from 'src/shared/database/peatio_production/entities/Withdraws';
import { TransferTracking } from 'src/shared/database/wallet_production/entities/TransferTracking';
import { WithdrawTracking } from 'src/shared/database/wallet_production/entities/WithdrawTracking';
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
  ],
  controllers: [DepositController],
  providers: [WalletService, PeatioService, Logger],
})
export class DepositModule {}
