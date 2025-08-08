import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("tid", ["tid"], { unique: true })
@Entity("pay_histories", { schema: "lending_production" })
export class PayHistories {
  @PrimaryGeneratedColumn({ type: "int", name: "id", unsigned: true })
  id: number;

  @Column("bigint", { name: "member_id" })
  memberId: string;

  @Column("int", { name: "lending_id" })
  lendingId: number;

  @Column("datetime", {
    name: "created_at",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt: Date;

  @Column("decimal", {
    name: "amount",
    precision: 32,
    scale: 16,
    default: () => "'0.0000000000000000'",
  })
  amount: string;

  @Column("decimal", { name: "pre_balance", precision: 32, scale: 16 })
  preBalance: string;

  @Column("double", { name: "annual_rate", precision: 8, scale: 2 })
  annualRate: number;

  @Column("int", { name: "period" })
  period: number;

  @Column("varchar", { name: "uid", length: 255 })
  uid: string;

  @Column("varchar", { name: "tid", unique: true, length: 255 })
  tid: string;

  @Column("varchar", { name: "pay_type", length: 255 })
  payType: string;
}
