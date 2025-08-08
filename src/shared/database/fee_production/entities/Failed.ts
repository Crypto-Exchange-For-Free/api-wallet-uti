import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('failed', { schema: 'fee_production' })
export class Failed {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string;

  @Column('bigint', { name: 'withdraw_id' })
  withdrawId: string;

  @Column('varchar', { name: 'uid', length: 255 })
  uid: string;

  @Column('bigint', { name: 'eth_fee', nullable: true })
  ethFee: string | null;

  @Column('varchar', { name: 'currency_id', length: 255 })
  currencyId: string;

  @Column('decimal', { name: 'amount', precision: 34, scale: 18 })
  amount: string;

  @Column('varchar', { name: 'reason', length: 255 })
  reason: string;

  @Column('datetime', { name: 'created_at' })
  createdAt: Date;
}
