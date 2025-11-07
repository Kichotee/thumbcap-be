import { AppAPIError } from "../utils/api-message.js";

// eslint-disable-next-line no-unused-vars
export const errorMiddleWare = (
  err: { message: any; cause: any; stack: any; statusCode: any },
  _: any,
  res: {
    statusCode: number;
    status: (arg0: any) => {
      (): any;
      new (): any;
      json: {
        (arg0: { success: boolean; message: any; stack: any }): void;
        new (): any;
      };
    };
  },
  next: any
) => {
  console.error(err.message + err.cause, "error");
  if (err.stack) {
    console.error(err);
  }
  const statusCode =
    err instanceof AppAPIError
      ? err.statusCode
      : res.statusCode === 200
      ? 500
      : res.statusCode;

  let errorMessage;
  if (statusCode === 500) {
    errorMessage =
      process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message + err.cause || "Internal Server Error";
  } else {
    errorMessage = err.message;
  }

  res?.status(statusCode).json({
    success: false,
    message: errorMessage,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};
