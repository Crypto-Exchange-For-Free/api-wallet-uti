import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/airdrop_info_production/entities/User';

@Injectable()
export class AirdropInfoService {
  constructor(
    @InjectRepository(User, 'airdropInfoConnection')
    private readonly airdropUserRepository: Repository<User>
  ) {}

  async hasUserJoinAirdrop(uid: string) {
    const user = await this.airdropUserRepository.count({
      where: {
        uid: uid,
      },
    });

    return user > 0;
  }
}
