import { Request, Response, NextFunction } from "express";
const Ajv = require("ajv");
const addFormats = require("ajv-formats");

const ajv = new Ajv({
  allErrors: true,
  //coerceTypes: true,
});
addFormats(ajv);
const validate = (schema: object, property = "body") => {
  const validator = ajv.compile(schema);

  return (req: Request, res: Response, next: NextFunction) => {
    const data = (req as any)[property];

    const valid = validator(data);
    if (!valid) {
      return res.status(400).json({
        success: false,
        error: true,
        message: validator.errors[0].message,
        data: {},
      });
    }

    next();
  };
};

export default validate;
