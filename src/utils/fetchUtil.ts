import { AppError } from "../config/errors";
import { FetchOptions } from "../interfaces/fetchHeaders";

export async function fetchUtil<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new AppError(
      `${response.status}: ${response.statusText} - ${errorBody}`
    );
  }
  return (await response.json()) as T;
}
