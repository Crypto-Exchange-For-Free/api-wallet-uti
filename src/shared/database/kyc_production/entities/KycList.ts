import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('kyc_list', { schema: 'kyc_production' })
export class KycList {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string;

  @Column('varchar', { name: 'uid', length: 32 })
  uid: string;

  @Column('varchar', { name: 'fullname', length: 100 })
  fullname: string;

  @Column('varchar', { name: 'user_ip', length: 200 })
  userIp: string;

  @Column('varchar', { name: 'nationality', length: 100 })
  nationality: string;

  @Column('varchar', { name: 'residential_address', length: 200 })
  residentialAddress: string;

  @Column('varchar', { name: 'city', length: 200 })
  city: string;

  @Column('varchar', { name: 'country', length: 100 })
  country: string;

  @Column('int', { name: 'postal_code' })
  postalCode: number;

  @Column('date', { name: 'date_of_birth' })
  dateOfBirth: string;

  @Column('varchar', { name: 'document', length: 200 })
  document: string;

  @Column('varchar', { name: 'document_number', nullable: true, length: 100 })
  documentNumber: string | null;

  @Column('varchar', { name: 'photo_document', length: 200 })
  photoDocument: string;

  @Column('varchar', { name: 'user_photo', length: 200 })
  userPhoto: string;

  @Column('varchar', {
    name: 'status',
    nullable: true,
    length: 45,
    default: () => "'process'",
  })
  status: string | null;

  @Column('datetime', { name: 'update_at' })
  updateAt: Date;

  @Column('datetime', { name: 'create_at', default: () => 'CURRENT_TIMESTAMP' })
  createAt: Date;

  @Column('varchar', { name: 'reason', nullable: true, length: 200 })
  reason: string | null;

  @Column('varchar', { name: 'repeat_ip', nullable: true, length: 500 })
  repeatIp: string | null;
}
