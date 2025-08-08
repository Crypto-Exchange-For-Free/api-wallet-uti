import { Column, Entity } from 'typeorm';

@Entity('currency', { schema: 'gas_production' })
export class Currency {
  @Column('varchar', { primary: true, name: 'currency_id', length: 10 })
  currencyId: string;

  @Column('varchar', {
    name: 'smart_contract_address',
    nullable: true,
    length: 100,
  })
  smartContractAddress: string | null;

  @Column('float', { name: 'gas_limit', nullable: true, precision: 12 })
  gasLimit: number | null;

  @Column('float', { name: 'gas_price', nullable: true, precision: 12 })
  gasPrice: number | null;
}
