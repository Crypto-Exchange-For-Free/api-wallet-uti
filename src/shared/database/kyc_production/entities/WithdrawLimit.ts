import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('withdraw_limit', { schema: 'kyc_production' })
export class WithdrawLimit {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id: number;

  @Column('int', { name: 'level' })
  level: number;

  @Column('decimal', { name: 'limit', precision: 32, scale: 15 })
  limit: string;
}
