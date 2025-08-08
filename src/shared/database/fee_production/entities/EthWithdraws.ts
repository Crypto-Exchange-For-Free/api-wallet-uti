import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Index('fk_withdraw_id', ['withdrawId'], {})
@Index('fk_member_id', ['memberId'], {})
@Entity('eth_withdraws', { schema: 'fee_production' })
export class EthWithdraws {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string;

  @Column('bigint', { name: 'withdraw_id' })
  withdrawId: string;

  @Column('bigint', { name: 'member_id' })
  memberId: string;

  @Column('varchar', { name: 'currency_id', length: 20 })
  currencyId: string;

  @Column('float', { name: 'amount', precision: 12 })
  amount: number;

  @Column('float', { name: 'eth_fee', precision: 12 })
  ethFee: number;

  @Column('int', { name: 'state' })
  state: number;

  @Column('datetime', { name: 'created_at', nullable: true })
  createdAt: Date | null;
}
