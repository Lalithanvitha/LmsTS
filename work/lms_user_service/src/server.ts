import dotenv from "dotenv";
dotenv.config();
// @ts-ignore
import express from "express";
// @ts-ignore
import morgan from "morgan";
import type { Request, Response, NextFunction } from "express";

import redisClient from "./config/redis";
import "./connection";
import "./utils/birthdayJob";
import empRoutes from "./routes/employeesRoutes";
import rolesRoutes from "./routes/rolesRoutes";
import authRoutes from "./routes/authenticationRoutes";
import bdayRoutes from "./routes/birthdayRoutes";

import { bootstrap } from "./connection";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.use("/api/employees", empRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/bday", bdayRoutes);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.message);
  res.status(500).json({ error: err.message });
});

app.listen(7000, () => {
  console.log("Server is running");
  bootstrap();
});
