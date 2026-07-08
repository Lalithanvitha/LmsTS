import { Model } from "../connection";
import { BaseModel } from "./baseModel";
const { leaveStatus } = require("../helpers/enumHelper");
class LeavesModel extends BaseModel {
  id!: number;
  emp_id!: number;
  leavereason!: string;
  status!: string;
  from_date!: Date;
  to_date!: Date;
  days!: number;
  email_sent!: boolean;
  document_url!: string;
  manager_id!: number;
  static get tableName() {
    return "leaves";
  }
  /*static get columns(){
        id:'id';
        emp_id:'emp_id';
        leavereason:'leavereason';
        status:'status';
        from_date:'from_date';
        to_date:'to_date;'
    }*/
  static get jsonSchema() {
    return {
      type: "object",
      /*required: [
        "emp_id",
        "leavereason",
        "from_date",
        "to_date",
        "days",
        "manager_id",
      ],*/
      properties: {
        id: {
          type: "number",
        },
        emp_id: {
          type: "number",
        },
        leavereason: {
          type: "string",
        },
        status: {
          type: "string",
          enum: [
            leaveStatus.PENDING,
            leaveStatus.APPROVED,
            leaveStatus.REJECTED,
          ],
        },
        from_date: {
          type: "string",
          format: "date",
        },
        to_date: {
          type: "string",
          format: "date",
        },
        created_at: {
          type: "string",
          format: "date",
        },
        updated_at: {
          type: "string",
          format: "date",
        },
        days: {
          type: "integer",
        },
        email_sent: {
          type: "boolean",
        },
        document_url: {
          type: "string",
        },
        manager_id: {
          type: "number",
        },
      },
    };
  }
  /*static get relationMappings() {
    const Employee = require("./employeesModel");
    return {
      employees: {
        relation: Model.BelongsToOneRelation,
        modelClass: Employee,
        join: {
          from: "leaves.emp_id",
          to: "employees.id",
        },
      },
    };
  }
  // Database index exists on:
  // (employee_id, status)
  //(status)*/
}
export default LeavesModel;
