import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import createError from "http-errors";
import logger from "../config/logger";
//import { getMongoDb } from "../mongoConnection";
import redisClient from "../config/redis";
type AuthRequest = Request & {
  user?: {
    sessionId: string;
  };
};

const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    logger.info("authmiddleware hit");
    // get authorization header
    const authHeader = req.headers.authorization;
    // check header exists
    if (!authHeader) {
      throw createError(401, "Token required");
    }
    // format:
    // Bearer token
    const token = authHeader.split(" ")[1];
    if (!token) {
      throw createError(401, "Token required");
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw createError(500, "JWT secret not configured");
    }
    // verify token
    const decoded = jwt.verify(token, secret) as unknown as {
      sessionId: string;
    };
    console.log(decoded.sessionId);
    // check session in DB
    const session = await redisClient.get(`session:${decoded.sessionId}`);

    if (!session) {
      throw createError(401, "Session expired");
    }
    // save user info in request
    req.user = decoded;
    logger.info("authmiddleware sessionId");

    next();
  } catch (err) {
    console.log(err);
    next(createError(401, "Invalid or expired token"));
  }
};
export default authMiddleware;
