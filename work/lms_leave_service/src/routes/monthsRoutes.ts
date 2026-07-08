import express from "express";
const route = express.Router();
import { Request, Response, NextFunction, RequestHandler } from "express";
import { getLeavesPerMonth } from "../services/monthServices";
import { errHandler } from "../utils/errHandler";
import {
  successResponse,
  paginationResponse,
  errorResponse,
} from "../utils/responseHandler";
import logger from "../config/logger";
import { LeavesQuerySchema } from "../validations/leavesSchema";
// utils/validate is a JS module without type declarations — import using import= to avoid TS error
import validate from "../utils/validate";
import authMiddleware from "../utils/authMiddleware";
import authorizeAdminOrHR from "../utils/authorizeMiddleware";

//get no.of leaves applied by all employees per month
route.get(
  "/approvedLeavesPerMonth",
  authMiddleware,
  authorizeAdminOrHR,
  validate(LeavesQuerySchema, "query"),
  async (req: Request, res: Response, next: NextFunction) => {
    errHandler(req, res, async () => {
      const result = await getLeavesPerMonth();
      // cast res to any to satisfy successResponse typing
      return successResponse(result);
    });
  },
);

export default route;
