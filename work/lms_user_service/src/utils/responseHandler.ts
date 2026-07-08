import { DBError, DataError, ValidationError, NotFoundError } from "objection";
import createError from "http-errors";

const successResponse = (
  data: any[] = [],
  message = "Success",
  status = 200,
) => {
  return {
    data: data,
    status: status,
    message: message,
    error: false,
  };
};

const paginationResponse = ({
  data = [],
  message = "Success",
  status = 200,
  error = false,
  per_page = 10,
  page_number = 1,
  total_records = 0,
}: {
  data?: any[];
  message?: string;
  status?: number;
  error?: boolean;
  per_page?: number;
  page_number?: number;
  total_records?: number;
} = {}) => {
  return {
    data: data,
    status: status,
    message: message,
    error: error,
    per_page,
    page_number,
    total_records,
  };
};

const paginationResponseMongodb = ({
  data = [],
  message = "Success",
  status = 200,
  error = false,
  per_page = 10,
  page_number = 1,
  total_records = 0,
  total_pages = 0,
}: {
  data?: any[];
  message?: string;
  status?: number;
  error?: boolean;
  per_page?: number;
  page_number?: number;
  total_records?: number;
  total_pages?: number;
} = {}) => {
  return {
    data: data,
    status: status,
    message: message,
    error: error,
    per_page,
    page_number,
    total_records,
    total_pages,
  };
};

const errorResponse = (err: Error & { status?: number }) => {
  let status = 500;
  let message = "Inernal Sever Error";

  if (err instanceof DBError) {
    status = 400;
    message = err?.message;
  } else if (err instanceof DataError) {
    status = 406;
    message = err?.message;
  } else if (err instanceof ValidationError) {
    status = 406;
    message = err?.message;
  } else if (err instanceof NotFoundError) {
    status = 404;
    message = err?.message;
  } else if (err.status) {
    status = err.status;
    message = err?.message;
  }
  return {
    data: {},
    message,
    status,
    error: true,
  };
};

export {
  successResponse,
  errorResponse,
  paginationResponse,
  paginationResponseMongodb,
};
