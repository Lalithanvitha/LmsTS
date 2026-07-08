import express from "express";
const route = express.Router();
//const wrapRoutes = require('../utils/wrapRoutes');
const roleServices = require("../services/roleServices");
import {
  roleSchema,
  RolesQuerySchema,
  RolesParamsSchema,
} from "../validations/roleSchema";
import validate from "../utils/validate";
import { errHandler } from "../utils/errHandler";
import {
  successResponse,
  paginationResponse,
  paginationResponseMongodb,
} from "../utils/responseHandler";
import { errorResponse } from "../utils/responseHandler";
import { pagination, paginationMongodb } from "../helpers/paginationHelper";
import logger from "../config/logger";
import authMiddleware from "../utils/authMiddleware";
import authorizeAdminOrHR from "../utils/authorizeMiddleware";

route.get(
  "/",
  authMiddleware,
  authorizeAdminOrHR,
  validate(RolesQuerySchema, "query"),
  async (req, res, next) => {
    logger.info("Roles router hit");
    errHandler(req, res, async () => {
      //console.log("roles errHandler")
      const { emp_id, page = 1, limit = 10 } = req.query;
      //console.log(emp_id,page,limit);
      const result = await roleServices.getRoles(emp_id, page, limit);
      logger.info("API's fetched successfully");
      return paginationResponse(result);
    });
  },
);
route.get(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(RolesParamsSchema, "params"),
  async (req, res, next) => {
    logger.info("Roles router hit");
    errHandler(req, res, async () => {
      const userId = req.params.id;
      console.log("loggedInUser=", userId);
      const result = await roleServices.getRolesById(userId);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);
route.post(
  "/",
  authMiddleware,
  authorizeAdminOrHR,
  validate(roleSchema),
  async (req, res, next) => {
    logger.info("Roles router hit");
    errHandler(req, res, async () => {
      const { name, emp_id } = req.body;
      const result = await roleServices.AddRole(name, emp_id);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);
route.put(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(RolesParamsSchema, "params"),
  validate(roleSchema),
  async (req, res, next) => {
    logger.info("Roles router hit");
    errHandler(req, res, async () => {
      const { id } = req.params;
      const { name, emp_id } = req.body;
      const result = await roleServices.UpdateRole(id, name, emp_id);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);
route.delete(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(RolesParamsSchema, "params"),
  async (req, res, next) => {
    logger.info("Roles router hit");
    errHandler(req, res, async () => {
      const { id } = req.params;
      const result = await roleServices.deleteRole(id);
      logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);

export default route;
