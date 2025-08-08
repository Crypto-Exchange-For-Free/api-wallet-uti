import { Column, Entity } from 'typeorm';

@Entity('bots', { schema: 'kyc_production' })
export class Bots {
  @Column('int', { primary: true, name: 'id' })
  id: number;

  @Column('varchar', { name: 'uid', length: 20 })
  uid: string;
}
