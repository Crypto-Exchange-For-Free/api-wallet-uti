import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('min_collection', { schema: 'gas_production' })
export class MinCollection {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id: number;

  @Column('varchar', { name: 'currency_id', length: 20 })
  currencyId: string;

  @Column('float', { name: 'from', precision: 12 })
  from: number;

  @Column('float', { name: 'to', precision: 12 })
  to: number;

  @Column('decimal', {
    name: 'min_collection_amount',
    precision: 34,
    scale: 18,
  })
  minCollectionAmount: string;
}
