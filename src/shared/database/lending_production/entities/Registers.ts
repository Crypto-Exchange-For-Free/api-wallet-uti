import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("registers", { schema: "lending_production" })
export class Registers {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column("bigint", { name: "member_id" })
  memberId: string;

  @Column("int", { name: "lending_id" })
  lendingId: number;

  @Column("decimal", { name: "amount", precision: 32, scale: 16 })
  amount: string;

  @Column("datetime", { name: "lockup_date" })
  lockupDate: Date;

  @Column("datetime", { name: "release_date" })
  releaseDate: Date;

  @Column("int", { name: "status", default: () => "'0'" })
  status: number;

  @Column("int", { name: "reward_id" })
  rewardId: number;
}
