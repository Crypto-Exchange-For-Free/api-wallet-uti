import { Column, Entity } from 'typeorm';

@Entity('gas_price', { schema: 'gas_production' })
export class GasPrice {
  @Column('int', { primary: true, name: 'id' })
  id: number;

  @Column('int', { name: 'price', nullable: true })
  price: number | null;

  @Column('datetime', { name: 'updated_at', nullable: true })
  updatedAt: Date | null;
}
