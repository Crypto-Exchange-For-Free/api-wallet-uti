import { Logger, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DepositLendings } from '../../shared/database/lending_production/entities/DepositLendings';
import { LendingController } from './lending.controller';
import { LendingService } from './lending.service';
import { LendingList } from 'src/shared/database/lending_production/entities/LendingList';
import { Rewards } from 'src/shared/database/lending_production/entities/Rewards';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [DepositLendings, LendingList, Rewards],
      'lendingConnection'
    ),
  ],
  controllers: [LendingController],
  providers: [LendingService, Logger],
  exports: [LendingService],
})
export class LendingModule {}
