import express, { Request, Response, NextFunction } from "express";

// extend Express Request to include `user` added by auth middleware
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}
const route = express.Router();
//const wrapRoutes = require('../utils/wrapRoutes');
//const employeesServices = require('../services/employeesServices');
const { getBirthdayEmployees } = require("../services/birthdayServices");
import { errHandler } from "../utils/errHandler";
import {
  errorResponse,
  paginationResponse,
  successResponse,
} from "../utils/responseHandler";
import logger from "../config/logger";
import {
  EmployeesBodySchema,
  EmployeesQuerySchema,
  EmployeesParamsSchema,
} from "../validations/EmployeesSchema";
import validate from "../utils/validate";
import authMiddleware from "../utils/authMiddleware";
import authorizeAdminOrHR from "../utils/authorizeMiddleware";

route.get(
  "/todayBirthday",
  authMiddleware,
  authorizeAdminOrHR,
  validate(EmployeesQuerySchema, "query"),
  async (req: Request, res: Response, next: NextFunction) => {
    //logger.info("Employees router hit");
    errHandler(req, res, async () => {
      //console.log("route hit")
      const result = await getBirthdayEmployees();
      console.log(req.user);
      //logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);

export default route;
