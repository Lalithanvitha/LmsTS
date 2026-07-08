import Ajv from "ajv";
import addFormats from "ajv-formats";
const LeavesSchema = {
  type: "object",

  properties: {
    id: {
      type: "string",
    },
    emp_id: {
      type: "string",
    },
    leavereason: {
      type: "string",
    },
    status: {
      type: "string",
    },
    from_date: {
      type: "string",
      format: "date",
    },
    to_date: {
      type: "string",
      format: "date",
    },
    days: {
      type: "string",
    },
    document_url: {
      type: "string",
    },
    manager_id: {
      type: "string",
    },
  },

  //required: ["emp_id", "leavereason", "from_date", "to_date", "days"],
};
const LeavesQuerySchema = {
  type: "object",
  properties: {
    page: {
      type: "string",
      pattern: "^[0-9]+$",
    },
    limit: {
      type: "string",
      pattern: "^[0-9]+$",
    },
    role: {
      type: "string",
    },
  },
  //required: ["page", "limit", "role"],
  //additionalProperties: false,
};

const LeavesParamsSchema = {
  type: "object",
  properties: {
    id: {
      type: "string",
      pattern: "^[0-9]+$",
    },
  },
  //required: ["id"],
  //additionalProperties: false,
};

export { LeavesSchema, LeavesQuerySchema, LeavesParamsSchema };
