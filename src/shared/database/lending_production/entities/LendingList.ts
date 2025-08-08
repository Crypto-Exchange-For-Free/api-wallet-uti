import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Rewards } from "./Rewards";

@Entity("lending_list", { schema: "lending_production" })
export class LendingList {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column("varchar", { name: "name", length: 500 })
  name: string;

  @Column("varchar", { name: "description", nullable: true, length: 500 })
  description: string | null;

  @Column("varchar", { name: "currency_id", length: 10 })
  currencyId: string;

  @Column("datetime", { name: "start_time" })
  startTime: Date;

  @Column("datetime", { name: "end_time" })
  endTime: Date;

  @Column("int", { name: "active" })
  active: number;

  @Column("varchar", { name: "ref_link", nullable: true, length: 500 })
  refLink: string | null;

  @Column("decimal", {
    name: "total_amount",
    precision: 32,
    scale: 16,
    default: () => "'0.0000000000000000'",
  })
  totalAmount: string;

  @Column("decimal", {
    name: "cap_amount",
    precision: 32,
    scale: 16,
    default: () => "'0.0000000000000000'",
  })
  capAmount: string;

  @Column("decimal", {
    name: "min_amount",
    precision: 32,
    scale: 16,
    default: () => "'0.0000000000000000'",
  })
  minAmount: string;

  @Column("decimal", {
    name: "cap_amount_per_user",
    nullable: true,
    precision: 32,
    scale: 16,
    default: () => "'0.0000000000000000'",
  })
  capAmountPerUser: string | null;

  @OneToMany(() => Rewards, (rewards) => rewards.lending)
  rewards: Rewards[];
}
