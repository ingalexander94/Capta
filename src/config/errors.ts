import { AppConstants } from "./constants";

export class AppError extends Error {
  public statusCode: number;
  public error: string;

  constructor(
    message: string,
    statusCode = 500,
    error = AppConstants.ERROR_MESSAGES.INTERNAL_ERROR
  ) {
    super(message);
    this.statusCode = statusCode;
    this.error = error;
  }
}

export class ValidationRequestParamsError extends AppError {
  constructor(message: string) {
    super(message, 400, AppConstants.ERROR_MESSAGES.INVALID_PARAMS);
  }
}
