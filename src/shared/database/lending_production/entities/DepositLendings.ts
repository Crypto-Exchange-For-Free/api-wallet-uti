import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity("deposit_lendings", { schema: "lending_production" })
export class DepositLendings {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id", unsigned: true })
  id: string;

  @Column("varchar", { name: "currency_id", length: 255 })
  currencyId: string;

  @Column("bigint", { name: "lending_id", nullable: true })
  lendingId: string | null;

  @Column("int", { name: "priority", default: () => "'0'" })
  priority: number;

  @CreateDateColumn({ name: "created_at", default: () => 'CURRENT_TIMESTAMP' })
  createdAt?: Date;
    
  @UpdateDateColumn({ name: "updated_at", onUpdate: 'CURRENT_TIMESTAMP', nullable: true })
  updatedAt?: Date;

  @Column("tinyint", { name: "active", default: () => "'1'" })
  active: number;
}
