import express from "express";
import { Router } from "express";
const route = express.Router();
import { Request, Response, NextFunction } from "express";

// `req.file` is provided by `multer` types; we augment `Multer.File` instead

import { errHandler } from "../utils/errHandler";
import {
  successResponse,
  errorResponse,
  paginationResponse,
} from "../utils/responseHandler";
import logger from "../config/logger";
import { knex } from "../connection";
// Import commonjs module with require to avoid missing declaration file error
const {
  getLeaveRequests,
  getLeaveRequestById,
  addLeaveRequests,
  updateLeaveRequest,
  deleteLeaveRequest,
  createLeave,
  getMonthlyLeavesOfEmployees,
  allEmployeeLeavesPerMonth,
  getManagerSubordinateLeaves,
  updateLeaveRequestByManager,
} = require("../services/leavesServices");
import { pagination } from "../helpers/paginationHelper";
import {
  LeavesSchema,
  LeavesQuerySchema,
  LeavesParamsSchema,
} from "../validations/leavesSchema";
import validate from "../utils/validate";
import authMiddleware from "../utils/authMiddleware";
import authorizeAdminOrHR from "../utils/authorizeMiddleware";
// @ts-ignore
import upload from "../utils/upload";

// Import commonjs module with require to avoid missing declaration file error
import uploadFileToS3 from "../services/s3Services";

//get monthly leaves of employees
interface LeavesOfEmployeesQuery {
  page?: string;
  limit?: string;
  [key: string]: any;
}

interface LeavesOfEmployeesBody {
  month: string | number;
}

route.get(
  "/leavesOfEmployees",
  authMiddleware,
  authorizeAdminOrHR,
  validate(LeavesSchema),
  async (
    req: Request<{}, {}, LeavesOfEmployeesBody, LeavesOfEmployeesQuery>,
    res: Response,
    next: NextFunction,
  ) => {
    errHandler(req, res, async () => {
      const page: number = parseInt(req.query.page as string) || 1;
      const limit: number = parseInt(req.query.limit as string) || 10;
      const { month }: LeavesOfEmployeesBody = req.body;

      const result = await allEmployeeLeavesPerMonth(month, page, limit);
      return successResponse(result);
    });
  },
);

interface ApplyLeaveBody {
  leavereason: string;
  from_date: string;
  to_date: string;
  days: number;
  [key: string]: any;
}

interface S3FileResponse {
  location: string;
  bucket: string;
  key: string;
  [key: string]: any;
}

interface ApplyLeaveRequest extends Request {
  file?: Express.Multer.File | undefined;
  user?: {
    id?: number;
    sessionId: string;
  };
}

route.post(
  "/apply-leave",
  authMiddleware,
  authorizeAdminOrHR,
  upload.single("attachment"),
  async (
    req: ApplyLeaveRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    logger.info("Apply Leave router hit");
    errHandler(req, res, async () => {
      const userId: number = req.user?.id || 0;
      const data: ApplyLeaveBody = req.body;
      let document_url: string | null = null;

      console.log("req.file =>", req.file);
      console.log("document_url =>", document_url);
      console.log("data before insert =>", data);

      if (req.file) {
        const fileResponse = await uploadFileToS3(req.file);
        if (typeof fileResponse === "string") {
          document_url = fileResponse;
        } else if (
          fileResponse &&
          typeof fileResponse === "object" &&
          "location" in fileResponse
        ) {
          // use a safe any-cast to access location when type inference is uncertain
          document_url = (fileResponse as any).location;
        } else {
          document_url = null;
        }
        console.log(document_url);
      }

      data.document_url = document_url;
      const result = await createLeave(userId, data);

      logger.info("Leave applied successfully");

      return successResponse(result);
    });
  },
);

//get no.of leaves employee applied per month
interface LeavesPerMonthParams {
  id?: string;
  [key: string]: any;
}

interface LeavesPerMonthQuery {
  page?: string;
  limit?: string;
  [key: string]: any;
}

route.get(
  "/leavesPerMonth/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(LeavesParamsSchema, "params"),
  async (
    req: Request<LeavesPerMonthParams, {}, {}, LeavesPerMonthQuery>,
    res: Response,
    next: NextFunction,
  ) => {
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const page: number = parseInt(req.query.page as string) || 1;
      const limit: number = parseInt(req.query.limit as string) || 10;
      const id: string = req.params.id || "";

      const result = await getMonthlyLeavesOfEmployees(id, page, limit);
      logger.info("API's fetched successfully");
      return paginationResponse(result);
    });
  },
);

interface GetLeavesQuery {
  status?: string;
  page?: string;
  limit?: string;
  [key: string]: any;
}

route.get(
  "/",
  authMiddleware,
  validate(LeavesQuerySchema, "query"),
  async (
    req: Request<{}, {}, {}, GetLeavesQuery>,
    res: Response,
    next: NextFunction,
  ) => {
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const userId: number = req.user?.id || 0;
      const status: string | undefined = req.query.status;
      const page: number = parseInt(req.query.page as string) || 1;
      const limit: number = parseInt(req.query.limit as string) || 10;

      console.log("userId", userId);
      console.log("req.user", req.user);

      const result = await getLeaveRequests(userId, status, page, limit);
      logger.info("API's fetched successfully");
      return paginationResponse(result);
    });
  },
);

interface ManagersSubordinatesQuery {
  status?: string;
  page?: string;
  limit?: string;
  [key: string]: any;
}

route.get(
  "/managersSubordinates",
  authMiddleware,
  validate(LeavesQuerySchema, "query"),
  async (
    req: Request<{}, {}, {}, ManagersSubordinatesQuery>,
    res: Response,
    next: NextFunction,
  ) => {
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const userId: number = req.user?.id || 0;
      const status: string | undefined = req.query.status;
      const page: number = parseInt(req.query.page as string) || 1;
      const limit: number = parseInt(req.query.limit as string) || 10;

      console.log("userId", userId);
      console.log("req.user", req.user);

      const result = await getManagerSubordinateLeaves(
        userId,
        status,
        page,
        limit,
      );
      logger.info("API's fetched successfully");
      return paginationResponse(result);
    });
  },
);
interface GetLeaveByIdParams {
  id?: string;
  [key: string]: any;
}

route.get(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(LeavesParamsSchema, "params"),
  async (
    req: Request<GetLeaveByIdParams>,
    res: Response,
    next: NextFunction,
  ) => {
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const id: string = req.params.id || "";
      const result = await getLeaveRequestById(id);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);
interface CreateLeaveBody {
  emp_id: string | number;
  leavereason: string;
  from_date: string;
  to_date: string;
  days: number;
}

route.post(
  "/",
  authMiddleware,
  authorizeAdminOrHR,
  validate(LeavesSchema),
  async (
    req: Request<{}, {}, CreateLeaveBody>,
    res: Response,
    next: NextFunction,
  ) => {
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const { emp_id, leavereason, from_date, to_date, days }: CreateLeaveBody =
        req.body;
      console.log(req.body);
      const result = await addLeaveRequests(
        emp_id,
        leavereason,
        from_date,
        to_date,
        days,
      );
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);
interface UpdateLeaveParams {
  id?: string;
  [key: string]: any;
}

interface UpdateLeaveBody {
  emp_id: string | number;
  leavereason: string;
}

route.put(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(LeavesSchema),
  validate(LeavesParamsSchema, "params"),
  async (
    req: Request<UpdateLeaveParams, {}, UpdateLeaveBody>,
    res: Response,
    next: NextFunction,
  ) => {
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const id: string = req.params.id || "";
      const { emp_id, leavereason }: UpdateLeaveBody = req.body;
      const result = await updateLeaveRequest(id, emp_id, leavereason);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);
interface DeleteLeaveParams {
  id?: string;
  [key: string]: any;
}

route.delete(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(LeavesParamsSchema, "params"),
  async (
    req: Request<DeleteLeaveParams>,
    res: Response,
    next: NextFunction,
  ) => {
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const id: string = req.params.id || "";
      const result = await deleteLeaveRequest(id);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);
interface CreateLeaveRequestBody {
  emp_id?: string | number;
  leavereason: string;
  from_date: string;
  to_date: string;
  days: number;
  [key: string]: any;
}

route.post(
  "/createLeave",
  authMiddleware,
  validate(LeavesSchema),
  async (
    req: Request<{}, {}, CreateLeaveRequestBody>,
    res: Response,
    next: NextFunction,
  ) => {
    console.log("Leaves router hit");
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const userId: number = req.user?.id || 0;
      const data: CreateLeaveRequestBody = req.body;
      console.log(data);
      const result = await createLeave(userId, data);
      console.log(result);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);

interface UpdateLeaveRequestByManagerBody {
  idl: string | number;
  status: string;
}

route.patch(
  "/",
  authMiddleware,
  async (
    req: Request<{}, {}, UpdateLeaveRequestByManagerBody>,
    res: Response,
    next: NextFunction,
  ) => {
    logger.info("Leaves router hit");
    errHandler(req, res, async () => {
      const id: number = req.user?.id || 0;
      const { idl, status }: UpdateLeaveRequestByManagerBody = req.body;
      const result = await updateLeaveRequestByManager(id, idl, status);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);

export default route;
