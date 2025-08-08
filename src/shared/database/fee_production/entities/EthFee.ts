import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('eth_fee', { schema: 'fee_production' })
export class EthFee {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id: number;

  @Column('decimal', { name: 'fee', nullable: true, precision: 6, scale: 6 })
  fee: string | null;

  @Column('datetime', { name: 'created_at', nullable: true })
  createdAt: Date | null;
}
