import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('history', { schema: 'fee_production' })
export class History {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string;

  @Column('bigint', { name: 'member_id' })
  memberId: string;

  @Column('float', { name: 'eth_fee', precision: 12 })
  ethFee: number;

  @Column('varchar', { name: 'type', nullable: true, length: 30 })
  type: string | null;

  @Column('float', { name: 'balance', precision: 12 })
  balance: number;

  @Column('float', { name: 'new_balance', precision: 12 })
  newBalance: number;

  @Column('datetime', { name: 'created_at', nullable: true })
  createdAt: Date | null;
}
