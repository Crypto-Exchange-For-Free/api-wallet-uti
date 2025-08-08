import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('black_list', { schema: 'kyc_production' })
export class BlackList {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id: number;

  @Column('varchar', { name: 'uid', length: 32 })
  uid: string;

  @Column('varchar', { name: 'document_number', length: 100 })
  documentNumber: string;

  @Column('varchar', { name: 'reason', nullable: true, length: 200 })
  reason: string | null;

  @Column('varchar', { name: 'user_ip', length: 100 })
  userIp: string;

  @Column('varchar', { name: 'user_photo', length: 200 })
  userPhoto: string;

  @Column('varchar', { name: 'document_photo', length: 200 })
  documentPhoto: string;

  @Column('varchar', { name: 'type', length: 200 })
  type: string;

  @Column('varchar', { name: 'repeat_number', nullable: true, length: 100 })
  repeatNumber: string | null;

  @Column('datetime', { name: 'update_at' })
  updateAt: Date;
}
