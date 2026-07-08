import "express-serve-static-core";

declare module "express-serve-static-core" {
  interface User {
    id?: number;
    sessionId: string;
    role?: string;
    [key: string]: any;
  }

  interface Request {
    user?: User;
  }
}

export {};
