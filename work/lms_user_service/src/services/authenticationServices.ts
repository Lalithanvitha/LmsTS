import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
//const EmployeesModel = require("../models/employeesModel");
//const SessionsModel = require("../models/sessionsModel");
import { v4 as uuidv4 } from "uuid";
import createError from "http-errors";
import express from "express";
const route = express.Router();
import morgan from "morgan";
import {
  errorResponse,
  paginationResponse,
  successResponse,
} from "../utils/responseHandler";
import { getDb } from "../connection";
import redisClient from "../config/redis";

//const crypto = require("crypto");

exports.login = async (email: string, password: string) => {
  const db = getDb();
  //const { email, password } = req.body;
  // check user
  const employee = await db.collection("employees").findOne({ email: email });
  if (!employee) {
    throw createError(401, "Invalid email");
  }
  // compare password
  const isMatch = await bcrypt.compare(password, employee.password);
  if (!isMatch) {
    throw createError(401, "Invalid password");
  }
  // generate session id
  const sessionId = uuidv4();
  // create token
  const token = jwt.sign(
    {
      id: employee.id,
      email: employee.email,
      sessionId,
    },
    // ensure JWT secret is defined and typed as string for jwt.sign
    (() => {
      if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET environment variable is not set");
      }
      return process.env.JWT_SECRET as string;
    })(),
    {
      expiresIn: "1d",
    },
  );
  // store session in redis
  await redisClient.set(
    `session:${sessionId}`,
    JSON.stringify({
      emp_id: employee.id,
      email: employee.email,
    }),
    {
      EX: 60 * 60 * 24, // 24 hours
    },
  );
  return { token };
};

//logout
exports.logout = exports.logout = async (sessionId: any) => {
  const db = getDb();
  await redisClient.del(`session:${sessionId}`);

  return {
    message: "Logged out successfully",
  };
};
