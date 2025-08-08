import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Users } from '../database/barong_production/entities/Users';
import { I18nService } from 'nestjs-i18n';
import { outputErrorWrapper } from '../http/outputSuccessWrapper';

@Injectable()
export class BarongService {
  constructor(
    @InjectRepository(Users, 'barongConnection')
    private readonly usersRepository: Repository<Users>,
    private readonly logger: Logger = new Logger(BarongService.name),
    private readonly i18n: I18nService
  ) {}

  async getUserLevel(uid: string) {
    const user = await this.usersRepository.findOne({
      where: {
        uid: uid,
      },
      select: ['level'],
    });

    if (!user) {
      this.logger.error(`user is invalid: ${uid || 'null'}'}`);
      throw new BadRequestException(outputErrorWrapper(this.i18n.t('user.invalid-user')));
    }

    return user?.level ?? 0;
  }
}
