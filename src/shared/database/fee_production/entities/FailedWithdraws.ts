import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('failed_withdraws', { schema: 'fee_production' })
export class FailedWithdraws {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id: number;

  @Column('varchar', { name: 'uid', length: 100 })
  uid: string;

  @Column('float', { name: 'eth_fee', precision: 12 })
  ethFee: number;

  @Column('varchar', { name: 'currency_id', nullable: true, length: 10 })
  currencyId: string | null;

  @Column('float', { name: 'amount', precision: 12 })
  amount: number;

  @Column('varchar', { name: 'reason', nullable: true, length: 1000 })
  reason: string | null;

  @Column('datetime', { name: 'created_at', nullable: true })
  createdAt: Date | null;
}
