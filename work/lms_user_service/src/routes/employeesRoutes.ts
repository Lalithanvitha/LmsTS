import express from "express";
const route = express.Router();
//const wrapRoutes = require('../utils/wrapRoutes');
//const employeesServices = require('../services/employeesServices');
const {
  getEmployees,
  getLoggedInEmployees,
  getEmployeeById,
  postEmployee,
  updateEmployee,
  deleteEmployee,
  createEmployee,
  employeesManager,
  managersEmployees,
} = require("../services/employeesServices");
import { errHandler } from "../utils/errHandler";
import {
  errorResponse,
  paginationResponse,
  paginationResponseMongodb,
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

//get employees manager
route.get(
  "/employeesManager",
  authMiddleware,
  validate(EmployeesQuerySchema, "query"),
  async (req, res, next) => {
    errHandler(req, res, async () => {
      const userId = req.user.id;
      const result = await employeesManager(userId);
      return successResponse(result);
    });
  },
);

route.get(
  "/managersEmployee",
  authMiddleware,
  //validate(EmployeesParamsSchema, "params"),
  async (req, res, next) => {
    errHandler(req, res, async () => {
      const userId = req.user.id;
      const result = await managersEmployees(userId);
      return successResponse(result);
    });
  },
);

//get logged in employee
route.get(
  "/loggedInEmployee",
  authMiddleware,
  validate(EmployeesQuerySchema, "query"),
  async (req, res, next) => {
    //logger.info("Employees router hit");
    errHandler(req, res, async () => {
      //console.log("route hit")
      const user = req.user;
      //const { role, page = 1, limit = 10 } = req.query;
      const result = await getLoggedInEmployees(user);
      console.log(req.user);
      //logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);
//create employee with password
route.post(
  "/createEmployee",
  authMiddleware,
  authorizeAdminOrHR,
  validate(EmployeesBodySchema),
  async (req, res, next) => {
    errHandler(req, res, async () => {
      const { name, email, password, manager_id, dob } = req.body;
      const result = await createEmployee(
        name,
        email,
        password,
        manager_id,
        dob,
      );
      console.log(result);
      return successResponse(result);
    });
  },
);

//get employees
route.get(
  "/",
  authMiddleware,
  authorizeAdminOrHR,
  validate(EmployeesQuerySchema, "query"),
  async (req, res, next) => {
    //logger.info("Employees router hit");
    errHandler(req, res, async () => {
      //console.log("route hit")
      //const user = req.user;
      const { role, page = 1, limit = 10 } = req.query;
      const result = await getEmployees(role, page, limit);
      console.log(req.user);
      //logger.info("API's fetched successfully");
      return paginationResponse(result);
    });
  },
);

//get employee by id
route.get(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(EmployeesParamsSchema, "params"),
  async (req, res, next) => {
    //logger.info("Employees router hit");
    errHandler(req, res, async () => {
      const id = req.params.id;
      const result = await getEmployeeById(id);
      //logger.info("API's fetched successfully");
      return successResponse(result);
    });
  },
);

//update employee
route.put(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(EmployeesParamsSchema, "params"),
  async (req, res, next) => {
    //logger.info("Employees router hit");
    errHandler(req, res, async () => {
      const { id } = req.params;
      const { name, email } = req.body;
      const result = await updateEmployee(id, name, email);
      //const  logger  = require('../config/logger');
      return successResponse(result);
    });
  },
);

//delete employee
route.delete(
  "/:id",
  authMiddleware,
  authorizeAdminOrHR,
  validate(EmployeesParamsSchema, "params"),
  async (req, res, next) => {
    //logger.info("Employees router hit");
    errHandler(req, res, async () => {
      const { id } = req.params;
      const result = await deleteEmployee(id);
      //const  logger  = require('../config/logger');
      return successResponse(result);
    });
  },
);

export default route;
