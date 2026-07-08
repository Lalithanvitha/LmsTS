/*import EventEmitter from "events";
import { sendLeaveStatusMail, sendLeaveAppliedMail } from "./mail";
const leaveEmitter = new EventEmitter();
import logger from "../config/logger";

leaveEmitter.on(
  "leaveStatusMail",
  async ({ employee, from_date, to_date, manager, status, idl }: any) => {
    try {
      const info = await sendLeaveStatusMail(
        employee.email,
        employee.name,
        from_date,
        to_date,
        manager.name,
        status,
      );

      logger.info(`Mail sent from leaveMailEvent: ${info}`);
      console.log("Mail sent:", info);
    } catch (err) {
      console.error("Mail error:", err);
    }
  },
);

leaveEmitter.on(
  "leaveApplyMail",
  async ({ employee, from_date, to_date, manager }: any) => {
    console.log("leaveApplyMail listener triggered");
    try {
      const info = await sendLeaveAppliedMail(
        employee.email,
        employee.name,
        from_date,
        to_date,
        manager.name,
        manager.email,
      );
    } catch (err) {
      console.error("Mail error:", err);
    }
  },
);

export { leaveEmitter };*/
