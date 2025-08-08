import {
  CacheModule,
  Logger,
  MiddlewareConsumer,
  Module,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Accounts } from './shared/database/peatio_production/entities/Accounts';
import { Members } from './shared/database/peatio_production/entities/Members';
import { Currencies } from './shared/database/peatio_production/entities/Currencies';
import { WithdrawModule } from './modules/withdraw/withdraw.module';
import { Users } from './shared/database/barong_production/entities/Users';
import { User } from './shared/database/airdrop_info_production/entities/User';
import { GasPrice } from './shared/database/gas_production/entities/GasPrice';
import { Currency } from './shared/database/gas_production/entities/Currency';
import { TransferTracking } from './shared/database/wallet_production/entities/TransferTracking';
import { EthWithdraws } from './shared/database/fee_production/entities/EthWithdraws';
import { WithdrawTracking } from './shared/database/wallet_production/entities/WithdrawTracking';
import { WithdrawLimitModule } from './modules/withdraw-limit/withdraw-limit.module';
import { RelationshipCurrencyModule } from './modules/relationship-currency/relationship-currency.module';
import { AuthMiddleware } from './shared/middlewares/auth.middleware';
import { EthFeeModule } from './modules/eth-fee/eth-fee.module';
import { WithdrawLimit } from './shared/database/kyc_production/entities/WithdrawLimit';
import { Blockchains } from './shared/database/peatio_production/entities/Blockchains';
import { Withdraws } from './shared/database/peatio_production/entities/Withdraws';
import { Deposits } from './shared/database/peatio_production/entities/Deposits';
import { DepositModule } from './modules/deposit/deposit.module';
import { OtpMiddleware } from './shared/middlewares/otp.middlewares';
import { TotpService } from './shared/services/otp.service';
import * as path from 'path';
import {
  I18nModule,
  AcceptLanguageResolver,
  QueryResolver,
  HeaderResolver,
} from 'nestjs-i18n';
import { BeneficiaryModule } from './modules/beneficiary/beneficiary.module';
import { LendingModule } from './modules/lending/lending.module';

const defaultTypeOrmConfig = {
  type: 'mysql',
  synchronize: false,
  autoLoadEntities: true,
};

@Module({
  imports: [
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
        watch: true,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        AcceptLanguageResolver,
        new HeaderResolver(['x-lang']),
      ],
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CacheModule.register({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      database: 'barong_production',
      name: 'barongConnection',
      entities: [Users],
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      database: 'peatio_production',
      name: 'peatioConnection',
      entities: [
        Members,
        Accounts,
        Currencies,
        Blockchains,
        Withdraws,
        Deposits,
      ],
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      database: 'wallet_production',
      name: 'walletConnection',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      entities: [TransferTracking, WithdrawTracking],
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      database: 'kyc_production',
      name: 'kycConnection',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      entities: [WithdrawLimit],
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      database: 'airdrop_info_production',
      name: 'airdropInfoConnection',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      entities: [User],
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      database: 'gas_production',
      name: 'gasConnection',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      entities: [GasPrice, Currency],
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      database: 'fee_production',
      name: 'feeConnection',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      entities: [EthWithdraws],
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      database: 'lending_production',
      name: 'lendingConnection',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      entities: [EthWithdraws],
      ...defaultTypeOrmConfig,
    }),
    DepositModule,
    WithdrawModule,
    WithdrawLimitModule,
    RelationshipCurrencyModule,
    EthFeeModule,
    BeneficiaryModule,
    LendingModule,
  ],
  controllers: [],
  providers: [TotpService, Logger],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes({
      path: 'user/*',
      method: RequestMethod.GET,
    });
    consumer.apply(AuthMiddleware).forRoutes({
      path: 'user/*',
      method: RequestMethod.POST,
    });
    consumer.apply(OtpMiddleware).forRoutes({
      path: 'user/wallet/withdraw',
      method: RequestMethod.POST,
    });
    consumer.apply(AuthMiddleware).forRoutes({
      path: 'user/*',
      method: RequestMethod.DELETE,
    });
  }
}
