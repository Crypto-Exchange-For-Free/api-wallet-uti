import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
} from 'typeorm';

@Index('fk_user_bot_idx', ['airdropId'], {})
@Index('fk_user_user_state_idx', ['airdropId', 'teleId'], {})
@Entity('user', { schema: 'airdrop_info_production' })
export class User {
  @Column('varchar', { primary: true, name: 'airdrop_id', length: 50 })
  airdropId: string;

  @Column('varchar', { primary: true, name: 'uid', length: 100 })
  uid: string;

  @Column('varchar', { name: 'tele_id', length: 100 })
  teleId: string;

  @Column('datetime', {
    name: 'created_at',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date | null;

  @Column('datetime', {
    name: 'updated_at',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date | null;
}
