import express from "express";
const route = express.Router();
import { errHandler } from "../utils/errHandler";
import {
  errorResponse,
  paginationResponse,
  successResponse,
} from "../utils/responseHandler";
import logger from "../config/logger";
const { login, logout } = require("../services/authenticationServices");
import authMiddleware from "../utils/authMiddleware";
//login
route.post("/login", async (req, res, next) => {
  errHandler(req, res, async () => {
    const { email, password } = req.body;
    const result = await login(email, password);
    console.log(result);
    return successResponse(result);
  });
});

//logout
route.post("/logout", authMiddleware, async (req, res, next) => {
  errHandler(req, res, async () => {
    const { sessionId } = req.user;
    const result = await logout(sessionId);
    console.log(result);
    return successResponse(result);
  });
});

export default route;
