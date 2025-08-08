import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("accounts", { schema: "lending_production" })
export class Accounts {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: string;

  @Column("varchar", { name: "uid", length: 255 })
  uid: string;

  @Column("bigint", { name: "member_id" })
  memberId: string;

  @Column("varchar", { name: "currency_id", length: 10 })
  currencyId: string;

  @Column("decimal", {
    name: "balance",
    precision: 34,
    scale: 18,
    default: () => "'0.000000000000000000'",
  })
  balance: string;

  @Column("decimal", {
    name: "locked",
    precision: 34,
    scale: 18,
    default: () => "'0.000000000000000000'",
  })
  locked: string;

  @Column("datetime", { name: "created_at" })
  createdAt: Date;

  @Column("datetime", { name: "updated_at" })
  updatedAt: Date;

  @Column("tinyint", { name: "block", nullable: true, default: () => "'0'" })
  block: number | null;
}
