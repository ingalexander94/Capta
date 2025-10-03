import { fetchUtil } from "../utils/fetchUtil";

export class ExternalApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async get<T>(
    endpoint: string = "",
    headers?: Record<string, string>
  ): Promise<T> {
    return fetchUtil<T>(`${this.baseUrl}${endpoint}`, {
      method: "GET",
      headers,
    });
  }
}
