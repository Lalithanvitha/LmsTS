import express from "express";
const route = express.Router();
import MonthsModel from "../models/monthsModel";

//get no.of leaves applied per month
export const getLeavesPerMonth = async () => {
  const result = await MonthsModel.query()
    .select("months.month_name")
    .count("leaves.id as total_leaves")
    .leftJoin("leaves", async function (this: any) {
      this.on(
        MonthsModel.knex().raw("EXTRACT(MONTH FROM leaves.from_date)"),
        "=",
        MonthsModel.knex().raw("months.month_num"),
      ).andOnVal("leaves.status", "APPROVED");
    })
    .groupBy("months.month_num", "months.month_name")
    .orderBy("months.month_num");
  //console.log("result=", result);
  return result;
};
