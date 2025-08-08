import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { LendingList } from "./LendingList";

@Index("rewards_lending_id_index", ["lendingId"], {})
@Entity("rewards", { schema: "lending_production" })
export class Rewards {
  @PrimaryGeneratedColumn({ type: "int", name: "reward_id" })
  rewardId: number;

  @Column("int", { name: "lending_id" })
  lendingId: number;

  @Column("int", { name: "period" })
  period: number;

  @Column("double", { name: "annual_rate", precision: 8, scale: 4 })
  annualRate: number;

  @ManyToOne(() => LendingList, (lendingList) => lendingList.rewards, {
    onDelete: "NO ACTION",
    onUpdate: "NO ACTION",
  })
  @JoinColumn([{ name: "lending_id", referencedColumnName: "id" }])
  lending: LendingList;
}
