import * as nodemailer from "nodemailer";
import { Liquid } from "liquidjs";
import path from "path";
const engine = new Liquid({
  root: path.join(__dirname, "../temps"), // root for layouts/includes lookup
  extname: ".liquid", // used for layouts/includes, defaults ""
});

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendLeaveStatusMail = async (
  employeeEmail: string,
  employeeName: string,
  from_date: string,
  to_date: string,
  managerName: string,
  status: string,
): Promise<any> => {
  const subject =
    status === "APPROVED" ? "Leave is approved" : "Leave is rejected";
  const template = status === "APPROVED" ? "approve.liquid" : "reject.liquid";
  const html = await engine.renderFile(template, {
    employeeEmail,
    employeeName,
    from_date,
    to_date,
    managerName,
    status,
  });
  const info = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: employeeEmail,
    subject,
    html,
  });
  return info;
};

const sendLeaveAppliedMail = async (
  employeeEmail: string,
  employeeName: string,
  from_date: string,
  to_date: string,
  managerName: string,
  managerEmail: string,
): Promise<void> => {
  const subject = "Leave request is submitted";
  const template = "apply.liquid";
  const html = await engine.renderFile(template, {
    employeeEmail,
    employeeName,
    from_date,
    to_date,
    managerName,
  });
  const managerHtml = await engine.renderFile("verify.liquid", {
    managerName,
    managerEmail,
    employeeName,
    from_date,
    to_date,
  });
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: employeeEmail,
    subject,
    html,
  });
  await transporter.sendMail({
    to: managerEmail,
    subject: "New Leave Request",
    html: managerHtml,
  });
};
export { sendLeaveStatusMail, sendLeaveAppliedMail };
