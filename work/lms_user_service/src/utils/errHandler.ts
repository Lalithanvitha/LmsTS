import { Request, Response } from "express";
import { errorResponse } from "./responseHandler";
// @ts-ignore
import logger from "../config/logger";
const errHandler = (
  req: Request,
  res: Response,
  cb: (req: Request, res: Response) => Promise<any>,
) => {
  //logger.info("errHandler")
  cb(req, res)
    ?.then((result) => {
      console.log(result);
      res?.status(result?.status ?? 200)?.send(result);
    })
    ?.catch((err) => {
      console.log(err);
      const error = errorResponse(err);
      res.status(error?.status ?? 500).send(error);
    });
};
export { errHandler };
