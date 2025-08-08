import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DepositLendings } from 'src/shared/database/lending_production/entities/DepositLendings';
import { LendingList } from 'src/shared/database/lending_production/entities/LendingList';
import { Repository } from 'typeorm';
@Injectable()
export class LendingService {
  constructor(
    @InjectRepository(DepositLendings, 'lendingConnection')
    private readonly depositLendingsRepository: Repository<DepositLendings>,
    @InjectRepository(LendingList, 'lendingConnection')
    private readonly listLendingsRepository: Repository<LendingList>,
    private readonly logger: Logger = new Logger(DepositLendings.name)
  ) {}

  // use to get all lending list [lending_list table]
  async getAllLendingList(): Promise<LendingList[]> {
    return await this.listLendingsRepository.find({
      order: {
        startTime: 'DESC',
      },
    });
  }

  async setupLendingAccount(
    accountData: Partial<DepositLendings>
  ): Promise<DepositLendings> {
    const newLendingAccount = this.depositLendingsRepository.create({
      ...accountData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  
    const savedLendingAccount = await this.depositLendingsRepository.save(newLendingAccount);
  
    return savedLendingAccount;
  }

  async getAllLendingAccounts(): Promise<DepositLendings[]> {
    return await this.depositLendingsRepository.find({
      where: { active: 1 },
      order: { createdAt: 'DESC' },
    });
  }

  async updateLendingAccount(
    id: string,
    updateData: Partial<DepositLendings>
  ): Promise<DepositLendings> {
    const lendingAccount = await this.depositLendingsRepository.findOne({
      where: { id },
    });
  
    if (!lendingAccount) {
      throw new BadRequestException(`Lending account with ID ${id} not found`);
    }
  
    const updatedAccount = {
      ...lendingAccount,
      ...updateData,
      updatedAt: new Date(),
    };
  
    const savedAccount = await this.depositLendingsRepository.save(updatedAccount);
  
    return savedAccount;
  }

  async getLendingAccountById(id: string): Promise<DepositLendings> {
    const lendingAccount = await this.depositLendingsRepository.findOne({
      where: { id, active: 1 },
    });

    if (!lendingAccount) {
      throw new BadRequestException('Lending account not found');
    }

    return lendingAccount;
  }

  async getLendingAccountsByCurrency(
    currencyId: string
  ): Promise<DepositLendings[]> {
    return await this.depositLendingsRepository.find({
      where: { currencyId, active: 1 },
      order: { priority: 'ASC' },
    });
  }

  async disableLendingAccount(id: string): Promise<DepositLendings> {
    return await this.updateLendingAccount(id, { active: 0 });
  }
}
