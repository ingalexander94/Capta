import { AppConstants } from "../config/constants";
import { ValidationRequestParamsError } from "../config/errors";
import { DateRequest } from "../interfaces/calculateDateRequestParams";

export class DateRequestValidator {
  static validate(params: {
    days?: string;
    hours?: string;
    date?: string;
  }): DateRequest {
    const { days, hours, date } = params;
    if (!days && !hours) {
      throw new ValidationRequestParamsError(
        AppConstants.ERROR_MESSAGES.MISSING_PARAMS
      );
    }
    let parsedDays: number | undefined;
    let parsedHours: number | undefined;
    if (days !== undefined) {
      parsedDays = Number(days);
      if (!Number.isInteger(parsedDays) || parsedDays < 0) {
        throw new ValidationRequestParamsError(
          AppConstants.ERROR_MESSAGES.DAYS_PARAM
        );
      }
    }
    if (hours !== undefined) {
      parsedHours = Number(hours);
      if (!Number.isInteger(parsedHours) || parsedHours < 0) {
        throw new ValidationRequestParamsError(
          AppConstants.ERROR_MESSAGES.HOURS_PARAM
        );
      }
    }
    let baseDate: Date;
    if (date) {
      if (!AppConstants.REGEX.UTC.test(date)) {
        throw new ValidationRequestParamsError(
          AppConstants.ERROR_MESSAGES.INVALID_DATE
        );
      }
      const parsed = new Date(date.endsWith("Z") ? date : date + "Z");
      if (isNaN(parsed.getTime())) {
        throw new ValidationRequestParamsError(
          AppConstants.ERROR_MESSAGES.INVALID_DATE
        );
      }
      const colombiaTime = new Date(parsed.getTime() - 5 * 60 * 60 * 1000);
      baseDate = colombiaTime;
    } else {
      const now = new Date();
      const colombiaTime = new Date(now.getTime() - 5 * 60 * 60 * 1000);
      baseDate = colombiaTime;
    }
    return {
      days: parsedDays,
      hours: parsedHours,
      date: baseDate,
    };
  }
}
