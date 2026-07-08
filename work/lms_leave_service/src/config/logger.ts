import winston from "winston";
import "winston-daily-rotate-file";
import path from "path";
const logDir = path.join(process.cwd(), "src/config");
const logger = winston.createLogger({
  level: "info",

  transports: [
    new winston.transports.DailyRotateFile({
      filename: path.join(logDir, "combined-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxFiles: "30d",
    }),

    new winston.transports.DailyRotateFile({
      filename: path.join(logDir, "error-%DATE%.log"),
      level: "error",
      datePattern: "YYYY-MM-DD",
      maxFiles: "30d",
    }),

    new winston.transports.Console(),
  ],
});

export default logger;
