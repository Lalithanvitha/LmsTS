import express from "express";
const route = express.Router();
import LeavesModel from "../models/leavesModel";
import MonthsModel from "../models/monthsModel";
import { successResponse } from "../utils/responseHandler";
import { errorResponse } from "../utils/responseHandler";
import { leaveStatus } from "../helpers/enumHelper";
import { pagination } from "../helpers/paginationHelper";
import { transaction } from "objection";
import createError from "http-errors";
import logger from "../config/logger";
import { raw } from "objection";
import { leaveEmitter } from "../utils/leaveMailEvent";
import { getMongoDb } from "../mongoConnection";
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
});

//get leaves of all employees per particular month
exports.allEmployeeLeavesPerMonth = async (
  month: string,
  page: number,
  limit: number,
) => {
  const db: any = await getMongoDb();
  const employees = await db.collection("employees").find().toArray();
  const knex = LeavesModel.knex();
  const leaveCounts = await knex("leaves")
    .select("emp_id")
    .count("* as total_leaves")
    .whereRaw("TO_CHAR(from_date, 'YYYY-MM') = ?", [month])
    .groupBy("emp_id");
  //console.log("leaveCounts:", leaveCounts);

  const result = employees.map((emp: any) => {
    const leave = leaveCounts.find((l: any) => l.emp_id === emp.id);
    //console.log("leave=", leave);
    return {
      name: emp.name,
      total_leaves: leave ? Number(leave.total_leaves) : 0,
    };
  });
  return result;
};

//create leave
exports.createLeave = async (userId: string | number, data: any) => {
  const db: any = getMongoDb();
  //function accepts request data
  logger.info("Leaves service hit");
  const trx = await LeavesModel.startTransaction();
  try {
    const userIdNumber = Number(userId);
    //const employee = await EmployeesModel.query(trx).findById(data.emp_id); //find employee with given id
    console.log("userId =", userId);
    console.log("typeof userId =", typeof userId);
    const employee = await db
      .collection("employees")
      .findOne({ id: userIdNumber });
    console.log(employee);
    // EmployeesModel.query(trx) means execute query inside the transaction
    logger.info("Logging employee in console");
    console.log(employee);
    if (!employee) {
      //if employee not found throw error
      throw createError(404, "Employee not found");
    }
    const days = Number(data.days);
    //logger.info("Logging data.days");
    //console.log(data.days);
    //console.log(typeof data.days);
    if (isNaN(days)) {
      throw createError(406, "Days must be a valid number");
    }
    if (employee.leave_balance < days) {
      //checks leave_balance ,if the condition becomes true,error is thrown
      throw createError(400, "Insufficient balance");
    }

    const month = new Date(data.from_date).getMonth() + 1;
    const year = new Date(data.from_date).getFullYear();
    const monthStart = new Date(year, month - 1, 1);
    const nextMonthStart = new Date(year, month, 1);
    type SumResult = { total?: number | string };
    const result = (await LeavesModel.query(trx)
      .where("emp_id", userIdNumber)
      .whereIn("status", ["APPROVED", "PENDING"])
      .where("from_date", ">=", monthStart)
      .where("to_date", "<", nextMonthStart)
      .sum("days as total")) as SumResult[];
    const monthlyUsed = Number(result?.[0]?.total ?? 0);
    logger.info("monthlyUsed");
    console.log(monthlyUsed);
    if (monthlyUsed + Number(data.days) > 2) {
      throw createError(
        403,
        `Your monthly used leaves are ${monthlyUsed}, per month you can apply only 2 leaves`,
      );
    }
    //create leave request
    logger.info("Inserting data");
    const Leave = await LeavesModel.query(trx).insert({
      //insert data into leaves table
      emp_id: userIdNumber,
      leavereason: data.leavereason,
      from_date: data.from_date,
      to_date: data.to_date,
      days: parseInt(data.days),
      document_url: data.document_url,
      status: "PENDING",
      manager_id: parseInt(data.manager_id),
    });
    logger.info("Logging leaves");
    console.log(Leave);
    const from_date = new Date(Leave.from_date).toDateString();
    const to_date = new Date(Leave.to_date).toDateString();
    const managerData = await db
      .collection("employees")
      .findOne({ id: userIdNumber }, { projection: { manager_id: 1, _id: 0 } });
    console.log("managerData= ", managerData);
    const manager = await db
      .collection("employees")
      .findOne({ id: managerData.manager_id });
    console.log("manager= ", manager);
    //const status = Leave.status;
    // COMMIT transaction
    await trx.commit();
    console.log("before emit");
    leaveEmitter.emit("leaveApplyMail", {
      employee,
      from_date,
      to_date,
      manager,
    });
    console.log("After Emit");
    await LeavesModel.query().findById(Leave.id).patch({ email_sent: true });
    const updatedLeave = await LeavesModel.query().findById(Leave.id);
    logger.info("logging updateLeave");
    console.log(updatedLeave);
    return updatedLeave;
  } catch (err: unknown) {
    // ROLLBACK transaction
    await trx.rollback();
    console.log("Something went wrong ");
    logger.error(err instanceof Error ? err.message : String(err));
    throw err;
  }
};

//get no.of leaves an employee applied per month
exports.getMonthlyLeavesOfEmployees = async (
  id: string | number,
  page: number,
  limit: number,
) => {
  const result = LeavesModel.query()
    .select(raw("TO_CHAR(from_date, 'YYYY-MM') as month"))
    .count("* as total_leaves")
    .where("emp_id", Number(id))
    .groupByRaw("TO_CHAR(from_date, 'YYYY-MM')")
    .orderByRaw("TO_CHAR(from_date, 'YYYY-MM')");
  const data = await pagination(result, page, limit);
  console.log(data);
  return data;
};
//get Employee's leaves
exports.getLeaveRequests = async (
  userId: string | number,
  status: string,
  page: number,
  limit: number,
) => {
  logger.info("Leaves service hit");
  const result = LeavesModel.query().where("emp_id", Number(userId));
  console.log(result);
  if (status) {
    result.where("status", status);
  }
  const data = await pagination(result, page, limit);
  console.log(data);
  if (data.data.length === 0) {
    throw createError(404, "Leave requests not found");
  }
  return data;
};

//manager's subordinates leaves
exports.getManagerSubordinateLeaves = async (
  userId: string | number,
  status: string,
  page: number,
  limit: number,
) => {
  //const db = getMongoDb();
  /*const subordinates = await db
    .collection("employees")
    .find({ manager_id: userId })
    .project({ id: 1 })
    .toArray();*/
  const managerId = Number(userId);
  const subordinates = await LeavesModel.query().where("manager_id", managerId);
  if (subordinates.length === 0) {
    throw createError(404, "You have no subordinates");
  }
  const employeeIds = subordinates.map((emp: { id: string | number }) =>
    Number(emp.id),
  );
  const result = LeavesModel.query().whereIn("emp_id", employeeIds);
  if (status) {
    result.where("status", status);
  }
  const data = await pagination(result, page, limit);
  return data;
};

//get employee leave request by id
exports.getLeaveRequestById = async (id: string | number) => {
  logger.info("Employees service hit");
  const result = await LeavesModel.query().findById(Number(id)); //fetch leave request of given id
  if (!result) {
    throw createError(404, "Leave request not found");
  }
  return result;
};

//Add employee's leaves (post)
exports.addLeaveRequests = async (
  emp_id: string | number,
  leavereason: string,
  from_date: string,
  to_date: string,
  days: number | string,
) => {
  logger.info("Employees service hit");
  if (!emp_id || !leavereason || !from_date || !to_date || !days) {
    //if emp_id,leavereason not mentioned, return error response
    throw createError(406, "All fields are required");
  }

  const result = await LeavesModel.query().insert({
    emp_id: Number(emp_id),
    leavereason,
    from_date: new Date(from_date),
    to_date: new Date(to_date),
    days: Number(days),
  }); //else insert emp_id ,leavereason into the leaves table
  return result;
};
//Update employee's leave(put)
exports.updateLeaveRequest = async (
  id: string | number,
  emp_id: string | number,
  leavereason: string,
  from_date: string,
  to_date: string,
  days: number | string,
  manager_id: number | string,
) => {
  if (
    emp_id === undefined &&
    leavereason === undefined &&
    from_date === undefined &&
    to_date === undefined &&
    days === undefined &&
    manager_id === undefined
  ) {
    //if emp_id,leavereason not mentioned, return error response
    throw createError(406, "Any one field is required");
  }
  const existingLeave = await LeavesModel.query().findById(Number(id)); //fetch a leave request with given id
  if (!existingLeave) {
    //if no leave with given id was found return error response
    throw createError(404, "Leave not found");
  }
  if (existingLeave.status === leaveStatus.PENDING) {
    const patch: any = {};

    if (emp_id !== undefined) {
      patch.emp_id = Number(emp_id);
    }

    if (leavereason !== undefined) {
      patch.leavereason = leavereason;
    }

    if (from_date !== undefined) {
      patch.from_date = new Date(from_date);
    }

    if (to_date !== undefined) {
      patch.to_date = new Date(to_date);
    }

    if (days !== undefined) {
      patch.days = Number(days);
    }

    if (manager_id !== undefined) {
      patch.manager_id = Number(manager_id);
    }

    const result = await LeavesModel.query().patchAndFetchById(
      Number(id),
      patch,
    );
    return result;
  } else {
    throw createError(406, "Status is not pending");
  }
};

//delete employee's leave request
exports.deleteLeaveRequest = async (id: string | number) => {
  logger.info("Employees service hit");
  const leave: any = await LeavesModel.query().findById(id);

  if (leave.document_url) {
    const objectKey = leave.document_url.split(".amazonaws.com/")[1];

    await s3.send(
      new DeleteObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: objectKey,
      }),
    );
  }

  const deletedLeaveRequest = await LeavesModel.query()
    .deleteById(id)
    .returning("*");

  return deletedLeaveRequest;
};

//updateLeaveRequestByManager (using transaction)
exports.updateLeaveRequestByManager = async (
  id: string | number,
  idl: string | number,
  status: string,
) => {
  logger.info("Leaves service hit");
  const db: any = getMongoDb();
  const trx = await LeavesModel.startTransaction();
  try {
    // Validate inputs
    if (!idl || !status) {
      throw createError(406, "Both idl and status are required");
    }
    // Validate status value
    const allowedStatus = ["APPROVED", "REJECTED"];
    if (!allowedStatus.includes(status)) {
      throw createError(400, "Invalid status");
    }
    // Fetch leave request
    const leave = await LeavesModel.query(trx).findById(idl);
    console.log(leave);
    if (!leave) {
      throw createError(404, "Leave request not found");
    }
    const employee = await db
      .collection("employees")
      .findOne({ id: leave.emp_id });
    const manager = await db.collection("employees").findOne({ id: id });
    console.log(manager);
    console.log(employee);
    if (!employee) {
      throw createError(404, "Employee not found");
    }
    // Check manager role
    if (leave.manager_id !== id) {
      throw createError(403, "Access denied");
    }
    // Prevent updating again
    if (leave.status !== "PENDING") {
      throw createError(400, "Leave already processed");
    }
    // APPROVED → deduct balance
    if (status === "APPROVED") {
      // Check balance
      if (employee.leave_balance < leave.days) {
        throw createError(400, "Insufficient leave balance");
      }
      // Deduct balance
      await db.collection("employees").updateOne(
        { id: leave.emp_id },
        {
          $inc: {
            leave_balance: -leave.days,
          },
        },
      );
    }
    // Update leave status
    const result = await LeavesModel.query(trx).patchAndFetchById(idl, {
      status: status,
    });
    const from_date = leave.from_date.toDateString();
    const to_date = leave.to_date.toDateString();
    // COMMIT transaction
    await trx.commit();
    leaveEmitter.emit("leaveStatusMail", {
      employee,
      from_date,
      to_date,
      manager,
      status,
      idl,
    });
    await LeavesModel.query().findById(idl).patch({ email_sent: true });
    const updatedLeave = await LeavesModel.query().findById(idl);
    return updatedLeave;
  } catch (err) {
    // ROLLBACK transaction
    await trx.rollback();
    if (err instanceof Error) {
      logger.error(err.message);
    } else {
      logger.error(String(err));
    }
    throw err;
  }
};
