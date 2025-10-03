import { CalendarConfig } from "../interfaces/calendarConfig";

export class AppConstants {
  static readonly ERROR_MESSAGES = {
    MISSING_PARAMS: "You must send at least ‘days’ or ‘hours’.",
    DAYS_PARAM: "'days' must be a positive integer.",
    HOURS_PARAM: "'hours' must be a positive integer.",
    INVALID_DATE: "The ‘date’ field must be in valid ISO 8601 UTC format.",
    INTERNAL_ERROR: "InternalError.",
    INTERNAL_ERROR_MESSAGE: "Internal error, please try again later.",
    INVALID_PARAMS: "InvalidParameters",
    SAFE_LOOP: "No valid date found within reasonable range (security loop).",
  };

  static readonly REGEX = {
    UTC: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?$/,
  };

  static readonly CALENDAR_CONFIG: CalendarConfig = {
    workingDays: [1, 2, 3, 4, 5],
    workStartHour: 8,
    workEndHour: 17,
    lunchStartHour: 12,
    lunchEndHour: 13,
  };
}
