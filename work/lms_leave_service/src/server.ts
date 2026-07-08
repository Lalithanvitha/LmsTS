import dotenv from "dotenv";
dotenv.config();
import express from "express";
import morgan from "morgan";
import type { Request, Response, NextFunction } from "express";

import redisClient from "./config/redis";
import "./connection";
import leaveRoutes from "./routes/leavesRoutes";
import monthRoutes from "./routes/monthsRoutes";
import { bootstrap } from "./connection";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.use("/api/leaves", leaveRoutes);
app.use("/api/month", monthRoutes);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.message);
  res.status(500).json({ error: err.message });
});

app.listen(3000, () => {
  console.log("Server is running");
  bootstrap();
});
