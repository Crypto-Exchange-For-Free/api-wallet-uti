import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("tid", ["tid"], { unique: true })
@Entity("withdraws_histories", { schema: "lending_production" })
export class WithdrawsHistories {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: string;

  @Column("bigint", { name: "member_id" })
  memberId: string;

  @Column("varchar", { name: "currency_id", length: 10 })
  currencyId: string;

  @Column("decimal", { name: "amount", precision: 32, scale: 16 })
  amount: string;

  @Column("datetime", {
    name: "completed_at",
    default: () => "CURRENT_TIMESTAMP",
  })
  completedAt: Date;

  @Column("varchar", { name: "tid", unique: true, length: 255 })
  tid: string;
}
