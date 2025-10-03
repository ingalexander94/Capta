import {
  APIGatewayProxyEvent,
  APIGatewayProxyHandler,
  APIGatewayProxyResult,
} from "aws-lambda";
import { DateRequestValidator } from "../validators/calculateDateRequestValidator";
import { ValidationRequestParamsError } from "../config/errors";
import { AppConstants } from "../config/constants";
import { ExternalApiService } from "../services/externalApiService";
import { DateNormalizerService } from "../services/dateNormalizerService";

export const handler: APIGatewayProxyHandler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const params = event.queryStringParameters || {};
    const validated = DateRequestValidator.validate(params);
    const holidaysApi = new ExternalApiService(process.env.HOLIDAYS_URL || "");
    const holidays: string[] = await holidaysApi.get();
    const dateNormalizerService = new DateNormalizerService(
      AppConstants.CALENDAR_CONFIG,
      holidays
    );
    const initialDate = dateNormalizerService.getValidDate(validated.date);
    const newWorkingDate = dateNormalizerService.addWorkingTime({
      date: initialDate,
      days: validated.days,
      hours: validated.hours,
    });
    const utcDate = new Date(newWorkingDate.getTime() + 5 * 60 * 60 * 1000);
    return {
      statusCode: 200,
      body: JSON.stringify({ date: utcDate.toISOString() }),
    };
  } catch (error) {
    if (error instanceof ValidationRequestParamsError) {
      return {
        statusCode: error.statusCode,
        body: JSON.stringify({ error: error.error, message: error.message }),
      };
    }
    console.error("Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: AppConstants.ERROR_MESSAGES.INTERNAL_ERROR,
        message: AppConstants.ERROR_MESSAGES.INTERNAL_ERROR_MESSAGE,
      }),
    };
  }
};
